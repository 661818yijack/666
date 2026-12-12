import test from 'node:test'
import assert from 'node:assert/strict'
import {explore} from './research/explore.mjs'
import {full} from './s046/full.mjs'

// Synthetic graphs only. Record calls outside the callbacks because the policies
// catch reviewer and verifier exceptions, including assertion failures.
const edge = (id, parent, candidate, mode = 'F') => ({id, parent, candidate, mode})
const answer = ({id, mode}) => ({
  id, relation: mode === 'F' ? 'effect' : 'cause', basis: 'The input increments by one.'
})
const decisions = log => log.filter(r => r.id)
const summary = log => decisions(log).map(r => [r.id, r.action, r.state, r.depth])

for (const [name, run] of [['Full', full], ['Compact', explore]]) {
  test(name + ' reviews siblings before descendants and isolates a failed sibling', async () => {
    const links = [
      edge('no', 'root', 'blocked'), edge('a', 'root', 'left'), edge('b', 'root', 'right'),
      edge('never', 'blocked', 'trap'), edge('aa', 'left', 'join'), edge('bb', 'right', 'join')
    ]
    const calls = []
    const log = await run('root', 'F', links, {
      review(batch) {
        calls.push(batch.map(x => x.id))
        return batch.map(answer).reverse()
      },
      verify: x => x.id !== 'no'
    })
    assert.deepEqual(calls, run === full
      ? [['no'], ['a'], ['b'], ['aa'], ['bb']]
      : [['no', 'a', 'b'], ['aa'], ['bb']])
    assert.deepEqual(summary(log), [
      ['no', 'hold', 'root', 0], ['a', 'advance', 'left', 1], ['b', 'advance', 'right', 1],
      ['aa', 'advance', 'join', 2], ['bb', 'advance', 'join', 2]
    ])
  })

  for (const mode of ['F', 'R']) {
    test(name + ' ' + mode + ' checks the dependency forward and defers the seventh level', async () => {
      const states = Array.from({length: 8}, (_, i) => String(mode === 'F' ? i : 7 - i))
      const links = states.slice(1).map((s, i) => edge('step' + (i + 1), states[i], s, mode))
      const sent = []
      const log = await run(states[0], mode, links, {
        review(batch) {
          sent.push(...batch.map(x => x.id))
          return batch.map(answer)
        },
        verify({parent, candidate}) {
          const [from, to] = mode === 'F' ? [parent, candidate] : [candidate, parent]
          return Number(from) + 1 === Number(to)
        },
        budget: 7
      })
      assert.deepEqual(sent, links.slice(0, 6).map(x => x.id))
      assert.deepEqual(summary(log), [
        ...links.slice(0, 6).map((x, i) => [x.id, 'advance', x.candidate, i + 1]),
        ['step7', 'attach', states[6], 6]
      ])
      assert.equal(decisions(log).at(-1).reason, 'defer to linked stage')
      if (run === full) assert.equal(decisions(log).at(-1).destination, 'overflow')
    })
  }

  test(name + ' retains width overflow even when spare review calls exist', async () => {
    const links = Array.from({length: 8}, (_, i) => edge('id' + i, 'root', 'state' + i))
    const sent = []
    const log = await run('root', 'F', links, {
      budget: 8, verify: () => true,
      review(batch) {
        sent.push(...batch.map(x => x.id))
        return batch.map(answer)
      }
    })
    assert.deepEqual(sent, links.slice(0, 6).map(x => x.id))
    assert.deepEqual(summary(log), [
      ...links.slice(0, 6).map(x => [x.id, 'advance', x.candidate, 1]),
      ['id6', 'attach', 'root', 0], ['id7', 'attach', 'root', 0]
    ])
    for (const row of decisions(log).slice(6)) {
      assert.equal(row.reason, 'defer to linked stage')
      if (run === full) assert.equal(row.destination, 'overflow')
    }
  })

  test(name + ' charges failed calls and keeps every unsent sibling at its parent', async () => {
    const links = [edge('a', '0', '1'), edge('b', '1', '2'), edge('c', '1', '3')]
    for (const budget of [0, 1, 2]) {
      const calls = []
      const log = await run('0', 'F', links, {
        budget, verify: () => true,
        async review(batch) {
          calls.push(batch.map(x => x.id))
          if (calls.length === 2) throw Error('synthetic failure')
          return batch.map(answer)
        }
      })
      const second = run === full ? ['b'] : ['b', 'c']
      assert.deepEqual(calls, [['a'], second].slice(0, budget))
      const rows = decisions(log)
      assert.deepEqual(summary(log), budget === 0 ? [['a', 'hold', '0', 0]] : [
        ['a', 'advance', '1', 1], ['b', 'hold', '1', 1], ['c', 'hold', '1', 1]
      ])
      for (const row of rows.filter(x => x.action === 'hold')) {
        const failed = budget === 2 && second.includes(row.id)
        assert.equal(row.reason, failed ? 'review failed' : 'budget exhausted')
        if (run === full) assert.equal(row.destination, 'unresolved')
      }
    }
  })

  test(name + ' rejects missing, malformed, duplicated and unrelated reviews before verification', async () => {
    const link = edge('item', '0', '1')
    const good = answer(link)
    for (const response of [
      undefined, good, [], [null], [{...good, id: 'other'}], [good, good],
      [good, {...good, relation: 'check'}], [{...good, basis: '  '}],
      [{...good, basis: ' END '}], [{...good, basis: 1}], [{id: 'item', relation: 'effect'}],
      [{...good, relation: 'advance'}]
    ]) {
      let checks = 0
      const log = await run('0', 'F', [link], {
        review: () => response,
        verify() { checks++; return true }
      })
      assert.deepEqual(summary(log), [['item', 'hold', '0', 0]], JSON.stringify(response))
      assert.equal(checks, 0)
      if (run === full) assert.equal(decisions(log)[0].destination, 'unresolved')
    }
  })

  test(name + ' requires literal confirmation and preserves rule failures', async () => {
    for (const result of [false, undefined, 'yes', 1, new Error('synthetic failure')]) {
      const log = await run('0', 'F', [edge('a', '0', '1')], {
        review: batch => batch.map(answer),
        async verify() {
          if (result instanceof Error) throw result
          return result
        }
      })
      assert.deepEqual(summary(log), [['a', 'hold', '0', 0]])
      const [row] = decisions(log)
      assert.equal(row.reason, result instanceof Error ? 'rule failed' : 'rule did not confirm the change')
      if (run === full) assert.equal(row.destination, 'unresolved')
    }
  })

  test(name + ' retains cycles and duplicate transitions without counting them twice', async () => {
    const links = [edge('a', '0', '1'), edge('copy', '0', '1'), edge('back', '1', '0')]
    const log = await run('0', 'F', links, {review: batch => batch.map(answer), verify: () => true})
    assert.deepEqual(summary(log), [
      ['a', 'advance', '1', 1], ['copy', 'attach', '0', 0], ['back', 'attach', '1', 1]
    ])
    if (run === full) assert.deepEqual(decisions(log).map(x => x.destination), ['child', 'same', 'same'])
  })

  test(name + ' rejects duplicate registration before dispatch', async () => {
    let calls = 0
    await assert.rejects(run('root', 'F', [edge('x', 'root', 'a'), edge('x', 'root', 'b')], {
      review() { calls++; return [] }, verify: () => true
    }))
    assert.equal(calls, 0)
  })
}

test('Full preserves the distinct destinations for each relationship in both directions', async () => {
  for (const mode of ['F', 'R']) {
    const expected = mode === 'F' ? 'effect' : 'cause'
    const opposite = mode === 'F' ? 'cause' : 'effect'
    for (const [relation, action, destination, target] of [
      [expected, 'advance', 'child', 'next'], [opposite, 'attach', 'opposite', 'parent'],
      ['peer', 'attach', 'origin', 'root'], ['check', 'attach', 'evidence', 'parent'],
      ['repeat', 'attach', 'same', 'parent'], ['pivot', 'attach', 'separate-objective', 'b'],
      ['unknown', 'hold', 'unresolved', 'parent']
    ]) {
      const checked = []
      const links = [edge('a', 'root', 'parent', mode), {...edge('b', 'parent', 'next', mode), origin: 'root'}]
      const basis = 'Synthetic relationship probe.'
      const log = await full('root', mode, links, {
        review: batch => batch.map(x => x.id === 'a' ? answer(x) : {id: x.id, relation, basis}),
        verify(x) { checked.push(x.id); return true }
      })
      const advance = action === 'advance'
      assert.deepEqual(checked, advance ? ['a', 'b'] : ['a'], relation)
      assert.deepEqual(summary(log), [
        ['a', 'advance', 'parent', 1], ['b', action, advance ? 'next' : 'parent', advance ? 2 : 1]
      ], relation)
      const row = decisions(log)[1]
      assert.deepEqual([row.destination, row.target], [destination, target], relation)
      assert.equal(row.reason, action === 'attach' ? relation : basis)
    }
  }
})
