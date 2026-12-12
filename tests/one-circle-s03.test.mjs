import {test} from 'node:test'
import assert from 'node:assert/strict'
import {assessmentBrief, checkAssessments} from '../harness/one-circle/assess.mjs'

const original = {prompt:'Which release preparation events could occur?',context:[{id:'log',text:'Example historical record'}]}
const q = assessmentBrief(original, [{id:'s1'}, {id:'s2'}])
const row = {scenarioId:'s1',possibility:'plausible',probabilityBp:7500,why:'Similar observations',when:'Before Friday',basis:'evidence',contextRefs:['log']}
const other = {...row, scenarioId:'s2',probabilityBp:9000,basis:'judgment',contextRefs:[]}
const check = (a,b=other) => checkAssessments(q,{inputId:q.inputId,assessments:[a,b]})
test('S03-01 overlapping events need not sum to 100 percent', () => assert.equal(check(row).assessments.length,2))
test('S03-02 keeps unknown distinct from a measured zero', () => {
  const unknown = {...row,possibility:'unknown',probabilityBp:null,when:null,basis:'unknown'}
  assert.equal(check(unknown).assessments[0].probabilityBp,null)
  assert.equal(check({...row,probabilityBp:0}).assessments[0].probabilityBp,0)
  assert.throws(() => check({...unknown,probabilityBp:0,basis:'judgment',when:'Friday'}),/unresolved possibility/)
})
test('S03-03 rejects missing horizon, unsupported evidence reference, contradictions and missing coverage', () => {
  assert.throws(() => check({...row,when:null}),/horizon/)
  assert.throws(() => check({...row,contextRefs:[]}),/evidence basis/)
  assert.throws(() => check({...row,possibility:'ruled_out'}),/positive probability/)
  assert.throws(() => check(row,row),/duplicate scenario assessments/)
  assert.throws(() => checkAssessments(q,{inputId:q.inputId,assessments:[row]}),/2 to 2/)
})
