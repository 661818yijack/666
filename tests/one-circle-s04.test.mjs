import {test} from 'node:test'
import assert from 'node:assert/strict'
import {filterScenarios} from '../harness/one-circle/filter.mjs'

const run = (values, threshold) => filterScenarios(
  values.map((_,i) => ({id:'s'+i})),
  values.map(([probabilityBp,possibility='plausible'],i)=>({scenarioId:'s'+i,possibility,probabilityBp})),
  threshold)
const states = result => result.decisions.map(x => x.status)
test('S04-01 exact boundary expands 50% and preserves the 49.99% branch', () => {
  assert.deepEqual(states(run([[4999],[5000],[5001]])), ['set_aside','expand','expand'])
  assert.deepEqual(states(run([[4999],[5000]],4999)), ['expand','expand'])
})
test('S04-02 unknown and ruled out never become eligible at a zero cutoff', () => {
  assert.deepEqual(states(run([[null],[0],[0,'ruled_out'],[null,'unknown']],0)),
    ['unresolved','expand','ruled_out','unresolved'])
})
test('S04-03 no qualifying branch is a valid result; there is no winner fallback', () => {
  assert.deepEqual(states(run([[3333],[3333],[3334]])),Array(3).fill('set_aside'))
  assert.deepEqual(states(run([])),[])
  assert.throws(() => run([[5000]], 10001),/threshold/)
})
