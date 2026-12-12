import {test} from 'node:test'
import assert from 'node:assert/strict'
import {categories,outcomesBrief,checkOutcomes} from '../harness/one-circle/outcomes.mjs'

const q = outcomesBrief({context:[]},{inputs:{scenarios:[{id:'s1'}],assessments:[]}},
  {byScenario:[{scenarioId:'s1',actions:[{id:'a1'},{id:'a2'}]}]})
const outcomes = categories.map(category=>({category,consequence:'Different consequence: '+category,
  why:'Depends on this action',assumption:null,probabilityBp:2000,contextRefs:[]}))
const row = {scenarioId:'s1',actionId:'a1',when:'Friday',stopReason:null,outcomes}
const second = {...row,actionId:'a2'}
const check = (a,b=second)=>checkOutcomes(q,{inputId:q.inputId,byAction:[a,b]})
const withFirst = (value)=>({...row,outcomes:[{...outcomes[0],...value},...outcomes.slice(1)]})
test('S06-01 requires the five categories under each exact action',()=>{
  assert.doesNotThrow(()=>check(row))
  assert.throws(()=>check(withFirst({category:'Good'})),/duplicate outcome categories/)
  assert.throws(()=>check({...row,actionId:'a9'}),/unknown action parent/)
  assert.throws(()=>checkOutcomes(q,{inputId:q.inputId,byAction:[row]}),/2 to 2/)
})
test('S06-02 does not normalize bad totals or turn unknown into zero',()=>{
  assert.throws(()=>check(withFirst({probabilityBp:1999})),/conditional outcome total/)
  assert.equal(check(withFirst({probabilityBp:null})).byAction[0].outcomes[0].probabilityBp,null)
  assert.throws(()=>check({...row,outcomes:[{...outcomes[0],probabilityBp:null},
    {...outcomes[1],probabilityBp:6000},...outcomes.slice(2)]}),/conditional outcome total/)
})
test('S06-03 supports an explicit stop and rejects copy-paste consequences',()=>{
  assert.doesNotThrow(()=>check({...row,outcomes:[],when:null,stopReason:'Scope undefined'}))
  assert.throws(()=>check(withFirst({consequence:outcomes[1].consequence})),/duplicate consequences/)
})
