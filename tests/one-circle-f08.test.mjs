import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProgress} from '../tools/progress.mjs'
import {hash,inputs,settings,weights,verify} from './one-circle/f08/protocol.mjs'
import {run} from '../harness/one-circle/run.mjs'

function sample() {
  const {source,draft}=inputs('development')[0]
  const input={source,step2:structuredClone(draft),constraintAudit:true}
  input.step2.scenarios.push({...draft.scenarios[0],id:'s2',condition:'Another possibility'})
  const findings=['s1','s2'].map(target=>({target,verdict:'conflict',reason:'Check scope'}))
  const {reviewId}=run(input).constraintReview.semantic
  return {...input,constraintAssessment:{reviewId,findings}}
}

test('F08 clearance is optional, target-specific, advisory and preserves history',()=>{
  const input=sample()
  const before=run(input)
  const {id}=before.constraintReview.semantic.recheck
  const decisions=[{target:'s1',verdict:'consistent',reason:'Respects the shared limit.'}]
  input.constraintAssessment.recheck={id,decisions}
  assert.deepEqual(run(input).constraintReview.semantic.warnings,input.constraintAssessment.findings)
  decisions[0].confirmation={verdict:'consistent',reason:'Only one slot is consumed.'}
  const after=run(input)
  assert.deepEqual(after.stages,before.stages)
  assert.deepEqual(after.request,before.request)
  assert.equal(after.step,3)
  assert.deepEqual(after.constraintReview.semantic.warnings.map(x=>x.target),['s2'])
  assert.deepEqual(after.constraintReview.semantic.findings,input.constraintAssessment.findings)
  for(const verdict of ['unsure','uphold']) {
    decisions[0].confirmation.verdict=verdict
    assert.deepEqual(run(input).constraintReview.semantic.warnings,input.constraintAssessment.findings)
  }
})

test('F08 rejects stale, duplicate, invented and unsupported clearances',()=>{
  const input=sample()
  const {id}=run(input).constraintReview.semantic.recheck
  const d={target:'s1',verdict:'consistent',reason:'Allowed'}
  for(const decisions of [[d,d],[{...d,target:null}],[{...d,verdict:'pass'}],[{...d,reason:' '}]]){
    input.constraintAssessment.recheck={id,decisions}
    assert.throws(()=>run(input))
  }
  input.constraintAssessment.recheck={id,decisions:[d]}
  input.constraintAssessment.findings[0].reason='New evidence'
  assert.throws(()=>run(input),/stale/)
  input.constraintAssessment.findings.forEach(f=>f.verdict='consistent')
  assert.throws(()=>run(input),/no warnings/)
})

test('F08 rechecks a justified stop without starting a new stage',()=>{
  const {source,draft}=inputs('development').find(t=>t.source.intent.WHAT===null)
  const input={source,constraintAudit:true,step2:{inputId:draft.inputId,stopReason:'No target supplied',scenarios:[]}}
  const {reviewId}=run(input).constraintReview.semantic
  input.constraintAssessment={reviewId,findings:[{target:null,verdict:'omission',reason:'Check target'}]}
  const {id}=run(input).constraintReview.semantic.recheck
  input.constraintAssessment.recheck={id,decisions:[{target:null,verdict:'consistent',reason:'No referent available.',confirmation:{verdict:'consistent',reason:'The earlier message is absent.'}}]}
  assert.deepEqual(run(input).constraintReview.semantic.warnings,[])
  assert.equal(run(input).status,'review_required')
})

test('F08 detects mixed runs, even with identical plans and status counts',t=>{
  const dir=mkdtempSync(join(tmpdir(),'f08-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const tasks=inputs('development')
  const fake=runId=>{
    const prefix=join(dir,runId)
    const log=prefix+'.jsonl'
    const ids=tasks.map(t=>runId+':'+t.key)
    const p=createProgress(ids,{file:log})
    const out=tasks.map(({key,source,draft},i)=>{
      p.start(ids[i])
      p.result(ids[i],'valid')
      return JSON.stringify({key,id:ids[i],sourceHash:hash(JSON.stringify([source,draft])),grade:'YES'})
    }).join('\n')
    const commit=JSON.parse(readFileSync(log,'utf8').split('\n')[0]).commit
    writeFileSync(prefix+'.out',out)
    const manifest={commit,run:runId,mode:'base',split:'development',settings,model:weights.primary,
      parent:null,log:hash(readFileSync(log)),output:hash(out)}
    writeFileSync(prefix+'.json',JSON.stringify(manifest))
    return {prefix,manifest,out}
  }
  const a=fake('one'),b=fake('two')
  const check=()=>verify(a.prefix,'development','base')
  assert.equal(check().grades.size,tasks.length)
  writeFileSync(a.prefix+'.out',b.out)
  assert.throws(check)
  writeFileSync(a.prefix+'.json',JSON.stringify({...a.manifest,output:hash(b.out)}))
  assert.throws(check)
})

test('F08 keeps uncertainty and validates confirmation evidence',()=>{
  const input=sample()
  const {id}=run(input).constraintReview.semantic.recheck
  const d={target:'s1',verdict:'consistent',reason:'Equivalent phrasing'}
  for(const confirmation of [null,{}, {verdict:'pass',reason:'pass'},{verdict:'consistent',reason:'  '}]){
    input.constraintAssessment.recheck={id,decisions:[{...d,confirmation}]}
    assert.throws(()=>run(input))
  }
  const confirmation={verdict:'consistent',reason:'The condition is still hypothetical.'}
  input.constraintAssessment.recheck={id,decisions:[{...d,verdict:'unsure',confirmation}]}
  assert.throws(()=>run(input))
  input.constraintAssessment.recheck={id,decisions:[{...d,confirmation}]}
  input.step2.scenarios[0].condition='New condition'
  assert.throws(()=>run(input),/stale/)
})

test('F08 keeps all sources, scenario widths and review targets intact',()=>{
  for(const task of inputs('development')) {
    const {source,draft:step2}=task
    const plain=run({source,step2})
    const input={source,step2,constraintAudit:true}
    const {reviewId}=run(input).constraintReview.semantic
    const findings=[{target:'s1',verdict:'unsure',reason:'Review scope'}]
    const {constraintReview,...result}=run({...input,constraintAssessment:{reviewId,findings}})
    assert.deepEqual(result,plain)
    assert.deepEqual(constraintReview.semantic.warnings,findings)
    assert.deepEqual(constraintReview.semantic.recheck.targets,['s1'])
  }
})

test('F08 preserves an existing warning for a concrete option when the target is unresolved',()=>{
  const {source,draft:step2}=inputs('development').find(t=>t.source.intent.WHAT===null)
  const input={source,step2,constraintAudit:true}
  const {reviewId}=run(input).constraintReview.semantic
  const findings=[{target:'s1',verdict:'conflict',reason:'Target unknown'}]
  input.constraintAssessment={reviewId,findings}
  const {id}=run(input).constraintReview.semantic.recheck
  const confirmation={verdict:'consistent',reason:'Seems plausible'}
  const decisions=[{...confirmation,target:'s1',confirmation}]
  input.constraintAssessment.recheck={id,decisions}
  const {semantic}=run(input).constraintReview
  assert.equal(semantic.recheck.unresolvedTarget,true)
  assert.deepEqual(semantic.recheck.decisions,decisions)
  assert.deepEqual(semantic.warnings,findings)
  assert.equal(run(input).step,3)
})
