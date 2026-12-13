import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {probes,originalIds} from './one-circle/f07-inputs.mjs'
import {cases,fixture,answer} from './one-circle/h01-score.mjs'
import {improves} from './one-circle/f07-score.mjs'
import {run} from '../harness/one-circle/run.mjs'

test('F07 keeps both original prompt-only cases and ten frozen pairs',()=>{
  const bytes=readFileSync(new URL('one-circle/f07-cases.json',import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'7e77f66dcc2f87d2f127f15ba819ff6be9048a61ce61c5cd09de63c980803b19')
  assert.equal(new Set(probes.map(r=>r[0])).size,12)
  assert.equal(originalIds.size,2)
  cases.forEach((row,i)=>{if(!row[2]) assert.deepEqual(probes[i],row)})
})

test('F07 changes only review guidance and keeps every candidate pending AI review',()=>{
  const guidance=new Map()
  for(const row of probes) {
    const {source}=fixture(row)
    assert.deepEqual(source.context,[])
    const request=run({source}).request
    assert.deepEqual(run({source,constraintAudit:true}).request,request)
    for(const reading of row.slice(4,6)) {
      const step2=answer(request,reading)
      const plain=run({source,step2})
      const {constraintReview,...actual}=run({source,step2,constraintAudit:true})
      assert.deepEqual(actual,plain)
      assert.deepEqual(constraintReview.semantic.pending,['s1'])
      assert.deepEqual(constraintReview.semantic.warnings,[])
      const unresolved=source.intent.WHAT===null
      if(guidance.has(unresolved)) assert.equal(constraintReview.semantic.guidance,guidance.get(unresolved))
      guidance.set(unresolved,constraintReview.semantic.guidance)
    }
  }
  assert.equal(new Set(guidance.values()).size,2)
  for(const row of cases.filter(r=>r[2])) {
    const {source}=fixture(row)
    const step2=answer(run({source}).request,row[4])
    const {semantic}=run({source,step2,constraintAudit:true}).constraintReview
    assert.ok(![...guidance.values()].includes(semantic.guidance))
  }
})

test('F07 fails on a lost correct reading even if total accuracy increases',()=>{
  const group=(correct,acceptedFaithful)=>({correct,acceptedFaithful,miss:0,malformed:0,falseAlarm:12-acceptedFaithful})
  const before={original:group(2,0),fresh:group(17,7),errors:['a','b']}
  const after={original:group(4,2),fresh:group(19,9),errors:['a']}
  assert.ok(improves(before,after))
  assert.equal(improves(before,{...after,errors:['new']}),false)
  assert.equal(improves(before,{...after,original:before.original}),false)
  assert.equal(improves(before,{...after,fresh:{...after.fresh,miss:1}}),false)
})

test('The prompt-only review respects the original case even if the summary is incomplete',()=>{
  const source={
    prompt:'Compare layouts that leave both exits clear.',
    context:[],
    intent:{WHAT:null,WHY:null,UNCERTAINTY:['The room dimensions are missing.']}
  }
  const q=run({source}).request
  const step2=answer(q,'Both exits are accessible.')
  const result=run({source,step2,constraintAudit:true})
  assert.deepEqual(result.request.original,source)
  assert.equal(result.step,3)
  assert.deepEqual(result.constraintReview.semantic.pending,['s1'])
  assert.deepEqual(result.constraintReview.semantic.warnings,[])
})

test('One or six prompt-only options, or a justified stop, retain the existing contract',()=>{
  const {source}=fixture(probes[0])
  const q=run({source}).request
  for(const n of [0,1,6,7]){
    const step2={inputId:q.inputId,scenarios:Array.from({length:n},(_,i)=>({
      id:'s'+i,scenario:'Layout '+i,condition:'Seats '+(i+10),contextRefs:[]
    })),stopReason:n?null:'No room dimensions'}
    if(n===7) {
      assert.throws(()=>run({source,step2,constraintAudit:true}),/0 to 6/)
      continue
    }
    const {constraintReview,...actual}=run({source,step2,constraintAudit:true})
    assert.deepEqual(actual,run({source,step2}))
    assert.deepEqual(constraintReview.semantic.pending,n?step2.scenarios.map(r=>r.id):[null])
  }
})

test('Archived F07 logs match every verdict and preserve all correct baseline readings',async()=>{
  const {score}=await import('./one-circle/f07-score.mjs')
  const replay=name=>score(...['jsonl','out'].map(ext=>new URL('one-circle/f07/'+name+'.'+ext,import.meta.url)))
  const before=replay('before'), final=replay('seventh')
  assert.equal(before.original.correct,2)
  assert.equal(before.fresh.correct,14)
  assert.equal(improves(before,final),true)
  for(const name of ['after','second','third','fourth','fifth','sixth']) {
    assert.equal(improves(before,replay(name)),false,name)
  }
  assert.equal(replay('independent').errors.length,5)
})
