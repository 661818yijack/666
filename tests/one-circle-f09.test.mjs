import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,fixture} from './one-circle/h01-score.mjs'
import {data} from './one-circle/h01-v2-request.mjs'
import {run} from '../harness/one-circle/run.mjs'
import {constraintReview,checkScenarios} from '../harness/one-circle/scenarios.mjs'
import {passes} from './one-circle/f09/score.mjs'

test('F09 advice leaves the complete source, original scenarios, binding and generation intact',()=>{
  for(const row of cases){
    const input=fixture(row)
    const {request}=run(input)
    const draft=data.trials.find(t=>!t.audit&&t.id===row[0]).step2
    const before=structuredClone({request,draft})
    const advice=constraintReview(request,draft,{audit:true}).semantic
    assert.deepEqual(request.original,input.source)
    assert.deepEqual({request,draft},before)
    assert.equal(checkScenarios(request,draft),draft)
    assert.deepEqual(advice.targets,draft.scenarios.length?draft.scenarios.map(x=>x.id):[null])
    assert.deepEqual(advice.pending,advice.targets)
    assert.equal(constraintReview(request,draft)?.semantic,undefined)
    assert.equal(advice.reviewId,constraintReview(request,draft,{audit:true}).semantic.reviewId)
    assert.deepEqual(run(input).request,request)
  }
})

test('F09 retention uses both comparators, strict fidelity and no rounding',()=>{
  const a={fidelity:5,useful:19,relevant:10,rows:20,narrowed:0,stops:1}
  const b={...a,fidelity:6,useful:20}
  const candidate={...b,fidelity:7,useful:18}
  assert.ok(passes(candidate,a,b))
  for(const change of [{useful:17},{fidelity:6},{relevant:9},{rows:19},{narrowed:1},{stops:2}]){
    assert.ok(!passes({...candidate,...change},a,b))
    assert.ok(!passes({...candidate,...change},b,a))
  }
})

test('F09 archived calls reconcile by unique run, status, input and revision',async()=>{
  const {replay}=await import('./one-circle/f09/replay.mjs')
  const {readFileSync}=await import('node:fs')
  const results=replay()
  assert.equal(results.attempts,158)
  assert.deepEqual(results,JSON.parse(readFileSync(new URL('one-circle/f09/results.json',import.meta.url))))
  assert.deepEqual(results.dev.acceptance,{local:false,source:false,state:false})
  assert.deepEqual(results.final.acceptance,{'final-local':false})
})

test('F09 distinguishes a justified stop from an unwarranted stop and binds advice to each',async()=>{
  const {verify}=await import('./one-circle/f09/score.mjs')
  const missing=cases.find(row=>row[0]==='missing')
  const {request}=run(fixture(missing))
  const stop=verify('stop-baseline')[0].step2
  assert.equal(stop.stopReason,missing[4])
  assert.deepEqual(stop.scenarios,[])
  const reviewed=constraintReview(request,stop,{audit:true}).semantic
  assert.deepEqual(reviewed.targets,[null])
  for(const arm of ['stop-local','stop-ordinary']){
    const changed=verify(arm)[0].step2
    assert.equal(changed.scenarios.length,6)
    assert.notEqual(constraintReview(request,changed,{audit:true}).semantic.reviewId,reviewed.reviewId)
  }
  const conditional=data.trials.find(t=>t.id==='conditional'&&!t.audit).step2
  const q=run(fixture(cases.find(row=>row[0]==='conditional'))).request
  assert.deepEqual(constraintReview(q,conditional,{audit:true}).semantic.targets,[null])
  assert.notEqual(conditional.inputId,stop.inputId)
})
