import test from 'node:test'
import assert from 'node:assert/strict'
import {bundle, expand, history, rank, repos, stats} from './w01/flow.mjs'

const checkpoints = [1, 3, 7, 14, 30, 60]
function rows(month, ages) {
  const opened = month + '-01T00:00:00Z'
  return ages.map((age, i) => [Number(month.slice(-2)) * 100 + i, opened,
    age === null ? null : new Date(Date.parse(opened) + age * 86400000).toISOString()])
}

function samples() {
  const cohorts = {}
  for (const month of ['2024-04', '2024-05', '2024-06', '2024-07', '2024-08'])
    cohorts[month] = rows(month, [3, 7, 14, 14])
  cohorts['2024-09'] = rows('2024-09', [1, 1, 3, 7])
  return cohorts
}

function forecast(arm) {
  const histories = repos.map(() => history(samples(), 0))
  return JSON.parse(JSON.stringify(bundle(histories, 0, arm)))
}

test('closure at a checkpoint counts as closed, and the 60-day cap applies per issue', () => {
  const sample = stats(rows('2024-09', [...checkpoints, 60.5, null, 0.25]))
  assert.deepEqual(sample.remaining, [7, 6, 5, 4, 3, 2])
  assert.equal(sample.meanDays, (1 + 3 + 7 + 14 + 30 + 60 + 60 + 60 + 0.25) / 9)
})

test('all six scenarios retain their time, basis and forward parent chain after serialization', () => {
  assert.equal(repos.length, 6)
  for (const arm of ['A', 'B', 'C']) {
    const record = forecast(arm)
    assert.deepEqual(record.scenarios.map(s => s.id), repos)
    assert.equal(record.direction, 'forward')
    assert.equal(record.source, 'GitHub issues')
    assert.equal(record.asOf, '2025-01')
    assert.equal(record.previous, null)
    assert.equal(record.latest, '2024-09')
    assert.equal(record.rankBy, arm === 'C' ? 'meanDays' : 'survivalAt60')
    if (arm === 'C') {
      assert.deepEqual(record.when, checkpoints)
      assert.match(record.why, /survivors/i)
      assert.equal(record.scenarios[0].meanDays, 3)
      continue
    }
    for (const {id, links} of record.scenarios) {
      assert.equal(links.length, checkpoints.length)
      for (const [i, link] of links.entries()) {
        assert.equal(link.id, id + '/' + (i + 1))
        assert.equal(link.parent, i ? links[i - 1].id : id)
        assert.deepEqual(link.when, [i ? checkpoints[i - 1] : 0, checkpoints[i]])
        assert.ok(link.why.trim())
      }
    }
  }
})

test('A and C compound identically and distinguish zero survival from an unsupported parent', () => {
  const a = forecast('A'), c = forecast('C')
  const path = expand(a, a.scenarios[0])
  assert.deepEqual(expand(c, c.scenarios[0]), path)
  assert.deepEqual(path.map(p => p.weight), [1/2, 1/2, 0, null, null, null])
  assert.deepEqual(path.map(p => p.fromOpening), [1/2, 1/4, 0, 0, 0, 0])
  assert.deepEqual(path.map(p => p.closesInInterval), [1/2, 1/4, 1/4, 0, 0, 0])
  assert.match(path[2].why, /0 of 1/)
  assert.match(path[3].why, /no eligible/i)
})

test('B conditions on blended parent mass even when only the older sample has survivors', () => {
  const b = forecast('B'), scenario = b.scenarios[0]
  assert.equal(b.earliest, '2024-04')
  assert.equal(b.recentMass, 0.5)
  assert.deepEqual(scenario.links[1].latest, [1, 2])
  assert.deepEqual(scenario.links[1].older, [15, 20])
  // Day 3 has mass 1/2 from opening and 3/4 at its parent, giving 2/3 locally.
  const path = expand(b, scenario)
  assert.deepEqual(path.map(p => p.weight), [3/4, 2/3, 1/2, 0, null, null])
  assert.deepEqual(path.map(p => p.fromOpening), [3/4, 1/2, 1/4, 0, 0, 0])
  assert.deepEqual(path.map(p => p.closesInInterval), [1/4, 1/4, 1/4, 1/4, 0, 0])
})

test('ranking rounds to twelve decimals before breaking ties in project order', () => {
  const scores = [0.5, 0.5000000000004, 0.5000000000006, 0, 0.5, 0]
  assert.deepEqual(rank(scores), [2, 0])
  assert.deepEqual(rank(scores, 3), [2, 0, 1])
})

test('January forecasts ignore newer cohorts and reject immature rows in either history window', () => {
  const cohorts = samples()
  const expected = history(cohorts, 0)
  cohorts['2024-10'] = rows('2024-10', [null])
  cohorts['2025-01'] = rows('2025-01', [null])
  assert.deepEqual(history(cohorts, 0), expected)
  for (const key of ['2024-04', '2024-09']) {
    const invalid = samples()
    invalid[key] = rows('2024-12', [null])
    assert.throws(() => history(invalid, 0), assert.AssertionError)
  }
})
