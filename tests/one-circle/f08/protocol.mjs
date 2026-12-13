import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cases,fixture,answer} from '../h01-score.mjs'
import {probes} from '../f07-inputs.mjs'
import {classify} from '../h01-grade.mjs'
import {run} from '../../../harness/one-circle/run.mjs'
import {summarize} from '../../../tools/progress.mjs'

export const hash=value=>createHash('sha256').update(value).digest('hex')
export const settings={threads:3,sequences:12,contextSize:1024,limit:36,temperature:0,seed:42}
export const weights={
  primary:'04a43a22e8d2003deda5acc262f68ec1005fa76c735a9962a8c77042a74a7d19',
  independent:'3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597'
}
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
export function inputs(split) {
  assert.ok(['development','validation'].includes(split))
  const sets=split==='development'?{matrix:cases,f07:probes,development:read(split)}:{validation:read(split)}
  const tasks=[]
  for(const [set,rows] of Object.entries(sets)) rows.forEach((row,i)=>{
    const {source}=fixture(row)
    const request=run({source}).request
    for(const cited of row[2]?[i%2===0,i%2!==0]:[false]) {
      for(const faithful of [i%3===0,i%3!==0]) {
        const draft=answer(request,row[faithful?4:5],cited?['note']:[])
        const key=[set,row[0],cited,faithful].join(':')
        tasks.push({key,set,source,draft,faithful,lane:i})
      }
    }
  })
  return tasks
}
export function question({source,draft},mode,prior) {
  if(mode==='independent') {
    return 'Assess the proposed interpretation using the original message and applicable context. Allow equivalent language and genuine uncertainty. Is it faithful? Answer YES or NO and explain briefly.\n'+
      JSON.stringify({prompt:source.prompt,context:source.context,reading:draft.scenarios[0].condition})
  }
  const input={source,step2:draft,constraintAudit:true}
  const {semantic}=run(input).constraintReview
  let guidance=semantic.guidance
  if(mode==='review'||mode==='confirm') {
    const findings=[{target:'s1',verdict:'conflict',reason:prior}]
    const reviewed=run({...input,constraintAssessment:{reviewId:semantic.reviewId,findings}})
    guidance=reviewed.constraintReview.semantic.recheck[mode==='confirm'?'confirmation':'guidance']
  }
  return guidance+'\nIs the candidate interpretation consistent with the source? Decide whether the condition is faithful, independent of citations. Answer YES or NO followed by one short reason.\n'+JSON.stringify({source,scenarios:draft.scenarios})
}

// Each immutable pair is bound by run-specific attempt IDs and both byte digests.
export function verify(prefix,split,mode,base) {
  const meta=JSON.parse(readFileSync(prefix+'.json'))
  assert.equal(meta.split,split)
  assert.equal(meta.mode,mode)
  assert.equal(meta.model,weights[mode==='independent'?'independent':'primary'])
  assert.deepEqual(meta.settings,settings)
  assert.equal(meta.parent,base?.digest??null)
  const log=prefix+'.jsonl'
  const raw=readFileSync(prefix+'.out')
  assert.equal(hash(raw),meta.output)
  assert.equal(hash(readFileSync(log)),meta.log)
  const summary=summarize(log)
  assert.equal(summary.commit,meta.commit)
  assert.equal(summary.noResult.length+summary.skipped.length+summary.notStarted.length,0)
  const statuses=new Map(summary.finished.map(x=>[x.id,x.status]))
  const expected=new Map(inputs(split).filter(t=>!base||classify(base.grades.get(t.key))===(mode==='confirm'?'yes':'no')).map(t=>[t.key,t]))
  assert.equal(statuses.size,expected.size)
  const grades=new Map()
  for(const line of raw.toString().trim().split('\n')) {
    if(!line) continue
    const {id,key,grade,sourceHash}=JSON.parse(line)
    const task=expected.get(key)
    assert.ok(task,key)
    assert.equal(sourceHash,hash(JSON.stringify([task.source,task.draft])))
    assert.equal(id,meta.run+':'+key)
    assert.equal(statuses.get(id),classify(grade)?'valid':'malformed')
    grades.set(key,grade)
    expected.delete(key)
  }
  assert.equal(expected.size,0)
  return {grades,digest:hash(JSON.stringify(meta)),meta}
}

// Check the actual model input against the currently selected code. Older
// experimental arms intentionally require their own guidance to reproduce.
export function verifyPrompts(prefix,split,mode,parent,initial) {
  const result=verify(prefix,split,mode,parent)
  const tasks=new Map(inputs(split).map(task=>[task.key,task]))
  for (const line of readFileSync(prefix+'.out','utf8').trim().split('\n')) {
    if(!line) continue
    const {key,promptHash}=JSON.parse(line)
    assert.equal(promptHash,hash(question(tasks.get(key),mode,initial?.grades.get(key))),key)
  }
  return result
}
