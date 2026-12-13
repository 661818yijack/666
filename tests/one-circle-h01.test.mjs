import test from 'node:test'
import assert from 'node:assert/strict'
import {raw,cases,fixture,answer,draft} from './one-circle/h01-score.mjs'
import {createHash} from 'node:crypto'
import {run} from '../harness/one-circle/run.mjs'
import {scenarioBrief, constraintBrief, constraintReview} from '../harness/one-circle/scenarios.mjs'

test('H01 frozen drafts compare identical input and preserve every accepted row',()=>{
  assert.equal(createHash('sha256').update(raw).digest('hex'),'8df00f572c3df1eaba97f319ac97fb982a6096082787711f613a9f3231698d4c')
  const flags=[], missed=[], falseFlags=[], skipped=[], disagreements=[]
  for(const row of cases) {
    const [id,,,,good,bad,expected]=row
    const {source,constraintRefs}=fixture(row)
    const original=structuredClone(source)
    const base=scenarioBrief(source), enhanced=constraintBrief(source,constraintRefs)
    assert.deepEqual(base.original,original)
    assert.deepEqual(enhanced.original,original)
    if(!constraintRefs.length) {
      assert.deepEqual(base,enhanced)
      skipped.push(id)
    }
    for(const condition of [good,bad]) {
      const a=draft(base,row,condition===good), b=draft(enhanced,row,condition===good)
      const snapshot=structuredClone(b)
      assert.equal(constraintReview(base,a),null)
      const review=constraintReview(enhanced,b)
      assert.equal(review===null,!constraintRefs.length)
      const flag=Boolean(review?.unreferenced.length)
      if(condition===bad) {
        if(flag!==expected) disagreements.push({id,expected,flag})
        if(flag) flags.push(id)
        else if(!['missing','unrelated','reversal'].includes(id)) missed.push(id)
      } else if(flag) falseFlags.push(id)
      assert.deepEqual(b,snapshot)
      assert.deepEqual(source,original)
      assert.deepEqual(a.scenarios,b.scenarios)
    }
  }
  // These are unsatisfied evaluation targets, recorded separately from API invariants.
  assert.deepEqual(disagreements,[
    {id:'paraphrase',expected:false,flag:true},
    {id:'blindspot',expected:true,flag:false},
    {id:'empty',expected:true,flag:false}
  ])
  assert.deepEqual(flags,['forward','reverse','conditional','settled','paraphrase','open','scope'])
  assert.deepEqual(missed,['blindspot','empty'])
  assert.deepEqual(falseFlags,['paraphrase'])
  assert.deepEqual(skipped,['missing','unrelated','reversal','blindspot'])
})

test('H01 advises without gating the flow or changing the reply contract',()=>{
  const input=fixture(cases[0]), q=run(input).request
  assert.equal(q.inputId,q.replyShape.inputId)
  assert.deepEqual(q.inputs.constraintRefs,['note'])
  const step2=answer(q,'Possibly shared')
  const next=run({...input,step2})
  assert.deepEqual(next.constraintReview.unreferenced,['note'])
  assert.equal(next.request.step,3)
  assert.deepEqual(next.request.original,input.source)
  assert.deepEqual(next.stages[2],step2)
  const stop=run({...input,step2:{inputId:q.inputId,stopReason:'Unclear',scenarios:[]}})
  assert.equal(stop.status,'review_required')
  assert.deepEqual(stop.constraintReview.unreferenced,['note'])
  assert.throws(()=>run({source:input.source,step2}),/current stage/)
  assert.throws(()=>run({...input,constraintRefs:['other']}),/reference/)
  assert.throws(()=>run({...input,constraintRefs:['note','note']}))
})

test('H01 counts references across siblings, leaves uncited text intact and retains width',()=>{
  const input=fixture(cases[2])
  input.source.context.push({id:'other',text:'🙂 备注'})
  input.constraintRefs.push('other')
  const q=run(input).request
  const reply=answer(q,'Funding remains uncertain',['note'])
  for(let i=2;i<=6;i++) reply.scenarios.push({id:'s'+i,scenario:'Case '+i,condition:'Conditional',contextRefs:[]})
  assert.deepEqual(constraintReview(q,reply).unreferenced,['other'])
  reply.scenarios[5].contextRefs=['other']
  assert.deepEqual(constraintReview(q,reply).unreferenced,[])
  reply.scenarios.push(reply.scenarios[0])
  assert.throws(()=>constraintReview(q,reply),/0 to 6/)
  assert.throws(()=>run({...input,source:{...input.source,prompt:'Changed'},step2:reply}),/current stage/)
})

test('H01 leaves a complete workshop replay unchanged beyond Step 02',async()=>{
  const {buildExample}=await import('./one-circle/workshop.mjs')
  const {example}=buildExample()
  const expected=run(example)
  const constraintRefs=['workshop']
  const q=run({source:example.source,constraintRefs}).request
  const step2={...example.step2,inputId:q.inputId}
  const {constraintReview:review,...actual}=run({...example,constraintRefs,step2})
  assert.deepEqual(review.unreferenced,[])
  assert.deepEqual(actual,{...expected,stages:{...expected.stages,2:step2}})
})
