import {test} from 'node:test'
import assert from 'node:assert/strict'
import {actionsBrief,checkActions} from '../harness/one-circle/actions.mjs'

const q = actionsBrief({context:[]},[{id:'s1'},{id:'s2'}], [{scenarioId:'s1'},{scenarioId:'s2'}],
  [{scenarioId:'s1',status:'expand'},{scenarioId:'s2',status:'set_aside'}])
const a = {id:'a1',actor:'Release owner',action:'Verify receipt',condition:'Receipt is accessible',why:'Resolve evidence gap',contextRefs:[]}
const check = row => checkActions(q,{inputId:q.inputId,byScenario:[row]})
const row = {scenarioId:'s1',actions:[a],stopReason:null}
test('S05-01 only eligible parents get action groups', () => {
  assert.deepEqual(q.inputs.scenarios.map(x=>x.id),['s1'])
  assert.deepEqual(q.inputs.assessments.map(x=>x.scenarioId),['s1'])
  assert.doesNotThrow(()=>check(row))
  assert.throws(()=>check({...row,scenarioId:'s2'}),/not eligible/)
})
test('S05-02 same action can be distinct under a different condition; exact duplicate cannot',()=>{
  assert.doesNotThrow(()=>check({...row,actions:[a,{...a,id:'a2',condition:'Release log requires helpdesk access'}]}))
  assert.throws(()=>check({...row,actions:[a,{...a,id:'a2'}]}),/duplicate action and condition/)
})
test('S05-03 records a blocked branch instead of inventing an action',()=>{
  assert.doesNotThrow(()=>check({...row,actions:[],stopReason:'No authorized release owner identified.'}))
  assert.throws(()=>check({...row,actions:[],stopReason:null}),/action stop reason/)
  assert.throws(()=>check({...row,actions:[{...a,actor:''}]}),/actor/)
})
