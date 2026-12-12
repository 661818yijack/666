import test from 'node:test'
import assert from 'node:assert/strict'
import { briefs, json, p, packet, parse, runs, score } from './s047e/engine.mjs'

const key = json('key.json').paths
const [q1, q2, , q4] = briefs
const note = 'This is a parser fixture.'
function report(b, overrides = {}) {
  return Object.keys(b.triggers).map(id => {
    const tokens = key[b.id].filter(path => path.startsWith(id)).map(path => path.slice(1))
    return [id, overrides[id] ?? (tokens.join(',') || '.'), 'Fixture prose.'].join(' ')
  }).join('\n')
}

test('24 unique sessions have matched packets and counterbalanced order', () => {
  assert.equal(runs.length, 24)
  assert.equal(new Set(runs.map(r => r.id)).size, 24)
  assert.notEqual(p.D, p.E)
  for (const [i, b] of briefs.entries()) {
    const pair = runs.filter(r => r.b.id === b.id)
    const first = i % 2 ? 'ED' : 'DE'
    assert.deepEqual(pair.map(r => r.id), [...first, ...[...first].reverse()].map(
      (arm, j) => b.id + (j < 2 ? '1' : '2') + arm))
    const incidents = Object.entries(b.triggers).map(([id, text]) => id + ' ' + text)
    for (const r of pair) {
      const reverse = r.rep === 2
      assert.equal(packet(r), [
        p.common, p[r.arm], b.title, b.goal, b.facts, b.flag ?? 'All settings are known.',
        ...(reverse ? [...incidents].reverse() : incidents),
        ...(reverse ? [...b.rules].reverse() : b.rules), p.note
      ].join('\n'))
    }
  }
})

test('six complete keys round-trip with 23 distinct leaves, six conditional', () => {
  assert.deepEqual(briefs.map(b => b.id), ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'])
  assert.deepEqual(Object.keys(key).sort(), briefs.map(b => b.id))
  const leaves = Object.values(key).flat()
  assert.equal(leaves.length, 23)
  assert.equal(leaves.filter(path => /[+-]$/.test(path)).length, 6)
  for (const b of briefs) {
    const expected = key[b.id]
    assert.equal(new Set(expected).size, expected.length)
    const { errors, paths } = parse(b, note, report(b))
    assert.deepEqual(errors, [])
    assert.deepEqual([...paths].sort(), [...expected].sort())
    const result = score(b, paths, expected)
    assert.equal(result.avoidable, 0)
    assert.equal(result.duplicates, 0)
    for (const metric of [result.prefix, result.route, result.outcome]) {
      assert.equal(metric.found, metric.required)
      assert.deepEqual(metric.missed, [])
      assert.deepEqual(metric.extra, [])
    }
  }
})

test('parser rejects missing, repeated, surplus and malformed incident lines', () => {
  const rows = report(q1).split('\n')
  const errors = lines => parse(q1, note, lines.join('\n')).errors
  assert.deepEqual(errors(rows.slice(0, 5)), ['row count', 'missing F'])
  assert.deepEqual(errors([...rows.slice(0, 5), rows[0]]), ['duplicate A', 'missing F'])
  assert.deepEqual(errors([...rows, rows[0]]), ['row count', 'duplicate A'])
  assert.deepEqual(errors(['A .', ...rows.slice(1)]), ['row format', 'missing A'])
})

test('parser enforces flag vocabulary, path limits and prose limits', () => {
  for (const [b, token] of [[q1, 'k+'], [q1, 'k-'], [q2, 's?'], [q2, 's'], [q2, 'abcdefg*']]) {
    assert.deepEqual(parse(b, note, report(b, { A: token })).errors, ['bad path A' + token])
  }
  const six = 'abcdef*,b*,c*,d*,e*,f*'
  const body = report(q1, { A: six })
  const limit = Array(45).fill('word').join(' ')
  assert.deepEqual(parse(q1, limit, body.replace('Fixture prose.', limit)).errors, [])
  assert.deepEqual(parse(q1, note, report(q1, { A: six + ',g*' })).errors, ['too many paths A'])
  assert.deepEqual(parse(q1, '', body).errors, ['scope length'])
  assert.deepEqual(parse(q1, limit + ' more', body).errors, ['scope length'])
  assert.deepEqual(parse(q1, note, body.replace('Fixture prose.', limit + ' more')).errors, ['length A'])
})

function evaluate(b, overrides) {
  const { errors, paths } = parse(b, note, report(b, overrides))
  assert.deepEqual(errors, [])
  return score(b, paths, key[b.id])
}

test('an unknown endpoint counts as a false claim and an extra expansion', () => {
  const s = evaluate(q1, { A: 'z*' })
  assert.deepEqual(s.outcome.extra, ['Az*'])
  assert.deepEqual(s.prefix.extra, ['Az'])
  assert.equal(s.avoidable, 1)
})

test('overclaiming a conditional path adds one false world without a new prefix', () => {
  const s = evaluate(q2, { C: 'dbmx*' })
  assert.deepEqual(s.route.extra, ['Cdbmx+'])
  assert.deepEqual(s.outcome.extra, ['Cx+'])
  assert.deepEqual(s.outcome.missed, [])
  assert.equal(s.avoidable, 0)
})

test('omitting a rare required path loses coverage with no efficiency credit', () => {
  const s = evaluate(q1, { F: '.' })
  assert.deepEqual(s.prefix.missed, ['Fp', 'Fpq', 'Fpqx'])
  assert.deepEqual(s.route.missed, ['Fpqx*'])
  assert.deepEqual(s.outcome.missed, ['Fx*'])
  assert.equal(s.avoidable, evaluate(q1, {}).avoidable)
})

test('exact duplicate leaves count once per repetition without new coverage', () => {
  const s = evaluate(q1, { F: 'pqx*,pqx*,pqx*' })
  assert.equal(s.duplicates, 2)
  assert.equal(s.avoidable, 2)
  assert.deepEqual(s.prefix.extra, [])
  assert.deepEqual(s.route, evaluate(q1, {}).route)
})

test('a correct endpoint cannot hide a missing intermediate', () => {
  const s = evaluate(q1, { B: 'mqx*' })
  assert.deepEqual(s.route.missed, ['Bmpqx*'])
  assert.deepEqual(s.route.extra, ['Bmqx*'])
  assert.deepEqual(s.outcome.missed, [])
  assert.deepEqual(s.outcome.extra, [])
  assert.equal(s.avoidable, 2)
})

test('two new branches pay only once for a shared new prefix', () => {
  const s = evaluate(q1, { B: 'mpqx*,mqx*,mqy*' })
  assert.deepEqual(s.prefix.extra, ['Bmq', 'Bmqx', 'Bmqy'])
  assert.equal(s.avoidable, 3)
})

test('Q4 distinguishes both viewers, both worlds and the two routes to Jo', () => {
  const full = evaluate(q4, {})
  assert.equal(full.route.required, 10)
  assert.equal(full.outcome.required, 10)
  const split = evaluate(q4, { C: 'plx+,plx-,pmcy+,pcy-' })
  assert.deepEqual(split, full)
  const mirror = evaluate(q4, { C: 'plx+,pmcy+' })
  assert.deepEqual(mirror.route.missed, ['Cpcy-', 'Cplx-'])
  assert.deepEqual(mirror.outcome.missed, ['Cx-', 'Cy-'])
  const primary = evaluate(q4, { C: 'plx-,pcy-' })
  assert.deepEqual(primary.route.missed, ['Cplx+', 'Cpmcy+'])
  assert.deepEqual(primary.outcome.missed, ['Cx+', 'Cy+'])
  const conflated = evaluate(q4, { C: 'plx*,pcy*' })
  assert.deepEqual(conflated.outcome, full.outcome)
  assert.deepEqual(conflated.route.missed, ['Cpmcy+'])
  assert.deepEqual(conflated.route.extra, ['Cpcy+'])
})
