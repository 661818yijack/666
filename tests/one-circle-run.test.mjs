import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {run,parseRun} from '../harness/one-circle/run.mjs'
import {buildExample,input} from './one-circle/workshop.mjs'

const cli = value => spawnSync(process.execPath,['harness/one-circle/run.mjs'],
  {input:JSON.stringify(value),encoding:'utf8'})
test('CLI 01 walks a workshop case through all stages and keeps decision open',()=>{
  const {example, requests} = buildExample()
  assert.deepEqual(requests.map(q=>q.step),[2,3,5,6])
  for (const q of requests) assert.deepEqual(q.original,input.source)
  const child = cli(example)
  assert.equal(child.status,0,child.stderr)
  const result = JSON.parse(child.stdout)
  assert.equal(result.status,'review_required')
  assert.equal(result.decision,'open')
  assert.deepEqual(result.stages[4].decisions.map(x=>x.status),['expand','set_aside','unresolved'])
  assert.equal(result.stages[5].byScenario.length,1)
  assert.equal(result.stages[6].byAction.length,2)
  assert.ok(result.stages[6].byAction.every(group=>group.outcomes.length===5))
  assert.equal(JSON.stringify(example),JSON.stringify(buildExample().example))
})
test('CLI 02 invalid stale reply fails after the original prompt changes',()=>{
  const {example} = buildExample()
  const child = cli({...example,source:{...example.source,prompt:'The workshop now has a written, agreed vision.'}})
  assert.equal(child.status,1)
  assert.match(child.stderr,/current stage input/)
})
test('CLI 03 rejects out-of-order input and duplicate (including escaped) keys',()=>{
  assert.throws(()=>run({...input,step6:{}}),/before step 2/)
  assert.throws(()=>parseRun('{"source":{},"s\\u006furce":{}}'),/duplicate JSON key/)
  assert.doesNotThrow(()=>parseRun('{"source":{"x":1},"other":{"x":2}}'))
})
test('CLI 04 no eligible scenarios returns all assessment rows without an action stage',()=>{
  const {example} = buildExample()
  const {step5,step6,...first} = example
  const result=run({...first,thresholdBp:9000})
  assert.equal(result.status,'review_required')
  assert.equal(result.stages[4].decisions.length,3)
  assert.equal(result.stages[5].status,'skipped')
  assert.throws(()=>run({...first,thresholdBp:9000,step5,step6}),/before step 5/)
})

test('CLI 05 a structurally valid claim can still contradict the original; verdict stays open',()=>{
  const source = {prompt:'If funding arrives, explore checker options. It has not arrived.',
    context:[],intent:{WHAT:'Explore checker options.',WHY:null,UNCERTAINTY:['Funding is not confirmed.']}}
  const q = run({source}).request
  const bad = {inputId:q.inputId,stopReason:null,scenarios:[
    {id:'s1',scenario:'Implementation is certain.',condition:'Funding already arrived.',contextRefs:[]}]}
  const result=run({source,step2:bad})
  assert.equal(result.status,'needs_reply')
  assert.equal(result.request.step,3)
  assert.match(result.request.original.prompt,/has not arrived/)
  assert.equal(result.stages[2].scenarios[0].condition,'Funding already arrived.')
})
test('CLI 06 an empty first-stage result records why and makes no downstream request',()=>{
  const q=run(input).request
  const result=run({...input,step2:{inputId:q.inputId,stopReason:'The target is unspecified.',scenarios:[]}})
  assert.equal(result.status,'review_required')
  assert.equal(result.stages[2].stopReason,'The target is unspecified.')
  assert.equal(result.stages[3].status,'skipped')
  assert.equal(result.stages[6].status,'skipped')
})
