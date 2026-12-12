import test from 'node:test'
import assert from 'node:assert/strict'
import {active, apply, check, draft, packet, protocol, root, runs, start, step,
  tasks, valid, words} from './s047/engine.mjs'

test('24 matched packets give each task all four conditions and only assigned resources', () => {
  assert.equal(runs.length, 24)
  assert.equal(new Set(runs.map(r => r.run)).size, 24)
  assert.equal(new Set(runs.map(packet)).size, 24)
  assert.deepEqual(tasks.map(t => t.spec).sort(), ['documented','documented','documented','legacy','legacy','legacy'])
  for (const t of tasks) {
    const group = runs.filter(r => r.t.id === t.id)
    assert.deepEqual(group.map(r => r.arm).sort(), [...'ABDP'])
    const base = [protocol.instruction, t.title, t.brief].join('\n')
    const analog = '\nRelated machine ' + t.analog.join('/')
    const partial = '\nIncomplete target ' + t.partial.join('/')
    for (const r of group) {
      assert.equal(r.run, t.id + r.arm)
      assert.equal(packet(r), base + ({D:'', A:analog, P:partial, B:analog + partial})[r.arm])
      assert.ok(!packet(r).includes(t.gold.join('/')))
    }
    assert.doesNotMatch(base, /[0-5?]{4}\/[0-5?]{4}/)
  }
})

// Count distinct transitions directly from rows, independently of apply().
function covered(rows, sequences) {
  const cells = new Set()
  for (const word of sequences) {
    let s = 0
    for (const ch of word) {
      const col = 'abcd'.indexOf(ch)
      cells.add(4 * s + col)
      s = Number(rows[s][col])
    }
  }
  return cells
}

test('active words and sealed words exercise the intended cells and hint mismatches', () => {
  const hidden = words(7)
  assert.equal(hidden.length, 16384)
  assert.equal(new Set(hidden).size, 16384)
  assert.ok(hidden.every(w => /^[abcd]{7}$/.test(w)))
  // Active cells, known active cells, analog errors, visible conflicts, active analog errors.
  const expected = {
    T1:[15,8,2,1,0], T2:[17,8,2,1,1], T3:[15,8,6,1,3],
    T4:[15,8,6,3,2], T5:[24,12,11,5,11], T6:[15,7,11,4,5]
  }
  const short = [1,2,3].flatMap(n => Array.from({length:4**n}, (_, i) =>
    i.toString(4).padStart(n, '0').replace(/./g, x => 'abcd'[x])))
  for (const t of tasks) {
    assert.match(t.probe, /^[abcd]{6}$/)
    assert.deepEqual(active(t), [...short, ...[4,5,6].map(n => t.probe.slice(0,n))])
    assert.equal(check(t, t.gold.join('/')).pass.length, 87)
    assert.ok(valid(t.gold.join('/')) && valid(t.analog.join('/')) && valid(draft(t)))
    const seen = covered(t.gold, active(t))
    assert.equal(covered(t.gold, hidden).size, 24)
    const gold = t.gold.join(''), analog = t.analog.join(''), partial = t.partial.join('')
    assert.match(t.partial.join('/'), /^[0-5?]{4}(\/[0-5?]{4}){5}$/)
    const indices = Array.from({length:24}, (_,i) => i)
    const known = indices.filter(i => partial[i] !== '?')
    const wrong = indices.filter(i => analog[i] !== gold[i])
    assert.equal(known.length, 12)
    for (const i of known) assert.equal(partial[i], gold[i])
    assert.equal(draft(t).replaceAll('/',''), indices.map(i =>
      partial[i] === '?' ? Math.floor(i/4) : partial[i]).join(''))
    const exposed = cells => cells.filter(i => seen.has(i)).length
    assert.deepEqual([seen.size, exposed(known), wrong.length,
      wrong.filter(i => known.includes(i)).length, exposed(wrong)], expected[t.id], t.id)
  }
})

// No solver attempts on the registered tasks. All controller inputs below are synthetic.
const scenario = (table, probe = 'aaaaaa') => ({t:{gold:table.split('/'), probe}, arm:'D'})
const solution = '1230/1111/2222/3333/4444/5555'
const run = scenario(solution)
const propose = (table, digit='1', relation='effect', use='n') =>
  [table, relation, digit, use, 'Change the failing transition while retaining the earlier paths.']

test('a wrong intermediate state fails even when the end state agrees', () => {
  const table = '1000/0111/2222/3333/4444/5555'
  const {t} = scenario(table)
  assert.equal(apply(table, 'aa'), '10')
  assert.equal(apply(root, 'aa'), '00')
  assert.ok(!check(t, root).pass.includes('aa'))
  assert.ok(check(t, table).pass.includes('aa'))
})

test('incorrect prediction blocks even a complete repair', async () => {
  const state = start(run.t)
  const r = await step(run, state, propose(solution, '2'))
  assert.equal(r.action, 'hold')
  assert.equal(r.reason, 'wrong target digit')
  assert.equal(r.evidence.repaired, true)
  assert.equal(r.evidence.prediction, false)
  assert.deepEqual(r.next, {...state, used:1})
})

test('diagnostics, unknown direction and repeated states consume tries without verification', async () => {
  let state = start(run.t)
  for (const [args, action, reason] of [
    [propose(solution,'1','check'), 'attach', 'check'],
    [propose(solution,'1','unknown'), 'hold', propose(solution)[4]],
    [propose(root), 'attach', 'repeated state']
  ]) {
    const r = await step(run, state, args)
    assert.deepEqual([r.action,r.reason,r.evidence], [action,reason,null])
    assert.deepEqual(r.next, {...state, used:state.used + 1})
    state = r.next
  }
})

test('new passes cannot excuse an unrepaired first failure or a regression', async () => {
  const state = start(run.t)
  const other = await step(run, state, propose('0230/1111/2222/3333/4444/5555'))
  assert.equal(other.reason, 'first failure remains')
  assert.ok(other.evidence.gain.includes('b'))
  assert.deepEqual(other.next, {...state, used:1})
  const r = await step(run, other.next, propose('1234/1111/2222/3333/4444/5555'))
  assert.equal(r.action, 'hold')
  assert.equal(r.reason, 'lost passing tests')
  assert.ok(r.evidence.gain.includes('a') && r.evidence.loss.includes('d'))
  assert.ok(r.evidence.gain.length > r.evidence.loss.length)
  assert.deepEqual(r.next, {...state, used:2})
})

test('invalid tables, directions, predictions, resource claims and missing basis close a run', async () => {
  const state = start(run.t)
  for (const args of [propose(solution.slice(1)), propose(solution.replace('1','6')),
    propose(solution,'1','cause'), propose(solution,'6'), propose(solution,'1','effect','a'),
    [...propose(solution).slice(0,4),'  '], ['stop',' '], []]) {
    const r = await step(run, state, args)
    assert.equal(r.action, 'hold')
    assert.deepEqual(r.next, {...state, used:1, status:'invalid submission'})
    await assert.rejects(step(run, r.next, propose(solution)), /closed run/)
  }
})

test('early stop preserves the current improvement without charging a try', async () => {
  const r = await step(run, start(run.t), propose('1000/1111/2222/3333/4444/5555'))
  assert.equal(r.action, 'advance')
  const reason = 'The remaining transitions are undocumented.'
  const stopped = await step(run, r.next, ['stop',reason])
  assert.deepEqual(stopped, {action:'stop', reason, next:{...r.next, status:'solver stop'}})
  await assert.rejects(step(run, stopped.next, propose(solution,'2')), /closed run/)
})

test('six rejected proposals close the run even with zero accepted repairs', async () => {
  assert.equal(protocol.budget, 6)
  let state = start(run.t)
  for (let i = 1; i <= 6; i++) {
    const r = await step(run, state, propose(solution, '0'))
    assert.deepEqual(r.next, {...state, used:i, status:i === 6 ? 'proposal limit' : 'continue'})
    state = r.next
  }
  await assert.rejects(step(run, state, propose(solution)), /closed run/)
})

test('one complete repair closes immediately and only active outcomes are reported', async () => {
  const r = await step(run, start(run.t), propose(solution))
  assert.equal(r.action, 'advance')
  assert.deepEqual(r.next, {table:solution, used:1, depth:1, passed:87, fail:null, status:'active pass'})
  await assert.rejects(step(run, r.next, propose(root)), /closed run/)
})

test('six successive verified repairs count as success on the last allowed proposal', async () => {
  const six = scenario('1234/5211/2222/3333/4444/5555')
  let state = start(six.t)
  for (const [i, word] of ['a','b','c','d','aa','ab'].entries()) {
    assert.equal(state.fail.word, word)
    const offset = [0,1,2,3,5,6][i]
    const digit = '123452'[i]
    const table = state.table.slice(0,offset) + digit + state.table.slice(offset+1)
    const r = await step(six, state, propose(table,digit))
    assert.equal(r.action, 'advance')
    assert.ok(r.evidence.gain.includes(word))
    assert.deepEqual(r.evidence.loss, [])
    assert.equal(r.next.passed, state.passed + r.evidence.gain.length)
    assert.equal(r.next.table, table)
    assert.equal(r.next.depth, i+1)
    assert.equal(r.next.used, i+1)
    assert.equal(r.next.status, i === 5 ? 'active pass' : 'continue')
    state = r.next
  }
  assert.equal(state.passed, 87)
  assert.equal(state.fail, null)
  await assert.rejects(step(six, state, propose(root)), /closed run/)
})
