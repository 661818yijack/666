import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,fixture,answer} from './one-circle/h01-score.mjs'
import {run} from '../harness/one-circle/run.mjs'

const audit = row => ({source:fixture(row).source,constraintAudit:true})
const pending = input => run(input).constraintReview.semantic
const assess = (input,findings) => ({...input,constraintAssessment:{reviewId:pending(input).reviewId,findings}})

test('H01 audit covers every frozen meaning independently of links and caller selection',()=>{
  let total=0
  for(const row of cases) {
    const input=audit(row)
    const request=run(input).request
    assert.deepEqual(request.original,input.source)
    assert.deepEqual(request,run({source:input.source}).request)
    for(const cited of input.source.context.length?[true,false]:[false]) {
      for(const faithful of [true,false]) {
        const step2=answer(request,row[faithful?4:5],cited?['note']:[])
        const data={...input,step2}
        assert.deepEqual(pending(data).pending,['s1'])
        // Simulated AI verdicts check transport only. These are not model accuracy scores.
        const finding={target:'s1',verdict:faithful?'consistent':'conflict',reason:row[4]}
        const result=run(assess(data,[finding]))
        assert.deepEqual(result.constraintReview.semantic.warnings,faithful?[]:[finding])
        assert.deepEqual(result.constraintReview.semantic.pending,[])
        assert.deepEqual(result.stages[2],step2)
        assert.deepEqual(result.request,run(data).request)
        total++
      }
    }
  }
  assert.equal(total,44)
})

test('Cited siblings cannot clear one another and a review cannot survive an edit',()=>{
  const input={...fixture(cases[0]),constraintAudit:true}
  const q=run(input).request
  const step2=answer(q,cases[0][4],['note'])
  step2.scenarios.push({...step2.scenarios[0],id:'s2',condition:cases[0][5]})
  const data={...input,step2}
  const conflict={target:'s2',verdict:'conflict',reason:'The single weekly slot is shared.'}
  const partial=assess(data,[conflict])
  const {constraintReview,step}=run(partial)
  assert.equal(step,3)
  assert.deepEqual(constraintReview.unreferenced,[])
  assert.deepEqual(constraintReview.semantic.pending,['s1'])
  assert.deepEqual(constraintReview.semantic.warnings,[conflict])
  for(const invalid of [[conflict,conflict],[{...conflict,target:'alien'}],[{...conflict,reason:' '}],[{...conflict,verdict:'pass'}]]) {
    assert.throws(()=>run(assess(data,invalid)))
  }
  assert.throws(()=>run({...input,constraintAssessment:partial.constraintAssessment}))
  assert.throws(()=>run({...input,constraintAudit:'true'}))
  step2.scenarios[1].condition='Different meaning'
  assert.throws(()=>run(partial),/stale/)
})

test('Stop review keeps uncertainty explicit and cannot block or restart a circle',()=>{
  const input=audit(cases[4])
  const step2={inputId:run(input).request.inputId,scenarios:[],stopReason:'Missing proposal'}
  const data={...input,step2}
  assert.deepEqual(pending(data).pending,[null])
  for(const verdict of ['unsure','omission']) {
    const finding={target:null,verdict,reason:'Check previous proposal'}
    const result=run(assess(data,[finding]))
    assert.equal(result.status,'review_required')
    assert.deepEqual(result.constraintReview.semantic.warnings,[finding])
  }
})

test('Existing replies can be reviewed without a new input ID or a changed downstream decision',async()=>{
  const {buildExample}=await import('./one-circle/workshop.mjs')
  const {example}=buildExample()
  const expected=run(example)
  const input={...example,constraintAudit:true}
  const {constraintReview,...result}=run(input)
  assert.deepEqual(result,expected)
  assert.deepEqual(constraintReview.semantic.pending,example.step2.scenarios.map(s=>s.id))
  const assessment=assess(input,[{target:example.step2.scenarios[0].id,verdict:'unsure',reason:'Recheck'}])
  assert.throws(()=>run({...assessment,constraintAudit:false}),/requires/)
  assert.deepEqual(run(assessment).stages,expected.stages)
})
