import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scenarioBrief, checkScenarios } from '../harness/one-circle/scenarios.mjs'

const input = {
  prompt: 'If funding arrives, compare ways to build a CSV checker.',
  context: [{id:'build',text:'The release pipeline uses TypeScript. The language choice is open.'}],
  intent: {WHAT:'Compare ways to build a CSV checker.', WHY:null, UNCERTAINTY:['Funding may not arrive.']}
}
const row = { id:'s1', scenario:'The project proceeds', condition:'If funding arrives', contextRefs:['build'] }
test('S02-01 preserves the original qualifier and context beside the intent', () => {
  const q = scenarioBrief(input)
  assert.deepEqual(q.original, input)
  assert.equal(checkScenarios(q, {inputId:q.inputId, scenarios:[row], stopReason:null}).scenarios.length, 1)
})
test('S02-02 rejects padding over six, unknown context and stale replies', () => {
  const q = scenarioBrief(input)
  const reply = scenarios => ({inputId:q.inputId, scenarios, stopReason:null})
  assert.throws(() => checkScenarios(q, reply(Array(7).fill(row))), /0 to 6/)
  assert.throws(() => checkScenarios(q, reply([{...row, contextRefs:['missing']}])) , /unknown reference/)
  const changed = scenarioBrief({...input, prompt:'Funding has arrived.'})
  assert.throws(() => checkScenarios(changed, reply([row])), /current stage/)
})
test('S02-03 accepts a reasoned stop and distinct conditions but rejects an exact repeated branch', () => {
  const q = scenarioBrief(input)
  assert.doesNotThrow(() => checkScenarios(q, {inputId:q.inputId, scenarios:[], stopReason:'No target given.'}))
  assert.throws(() => checkScenarios(q, {inputId:q.inputId, scenarios:[], stopReason:null}), /stop reason/)
  const second = {...row, id:'s2', condition:'If a temporary budget is approved'}
  assert.doesNotThrow(() => checkScenarios(q, {inputId:q.inputId, scenarios:[row,second], stopReason:null}))
  assert.throws(() => checkScenarios(q, {inputId:q.inputId, scenarios:[row,{...row,id:'s2'}], stopReason:null}), /duplicate scenario/)
})
