// Offline replay. Refuse partial runs and never discard a malformed answer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {classify} from './h01-grade.mjs'
import {probes,originalIds} from './f07-inputs.mjs'
import {summarize} from '../../tools/progress.mjs'

export function score(log,output) {
  const progress=summarize(log)
  assert.equal(progress.noResult.length+progress.notStarted.length+progress.skipped.length,0)
  const completed=new Map(progress.finished.map(x=>[x.id,x.status]))
  const remaining=new Set(probes.flatMap(([id])=>[true,false].map(f=>`matrix:${id}:false:${f}`)))
  assert.equal(remaining.size,24)
  assert.equal(completed.size,remaining.size)
  const empty=()=>({correct:0,miss:0,falseAlarm:0,malformed:0,acceptedFaithful:0})
  const result={commit:progress.commit,original:empty(),fresh:empty(),errors:[]}
  for(const line of readFileSync(output,'utf8').trim().split('\n')) {
    const {id,cited,faithful,grade}=JSON.parse(line)
    assert.equal(cited,false)
    assert.equal(typeof faithful,'boolean')
    const key=`matrix:${id}:false:${faithful}`
    assert.ok(remaining.delete(key),key)
    const vote=classify(grade)
    assert.equal(completed.get(key),vote?'valid':'malformed')
    const tally=originalIds.has(id)?result.original:result.fresh
    if(vote && (vote==='yes')===faithful) {
      tally.correct++
      if(faithful) tally.acceptedFaithful++
    } else {
      tally[!vote?'malformed':faithful?'falseAlarm':'miss']++
      result.errors.push(key)
    }
  }
  assert.equal(remaining.size,0)
  return result
}

export function improves(before,after) {
  return ['original','fresh'].every(group=>{
    const a=before[group], b=after[group]
    return b.correct>a.correct && b.malformed===0 && b.miss<=a.miss &&
      b.falseAlarm<=a.falseAlarm && b.acceptedFaithful>=a.acceptedFaithful
  }) && after.errors.every(key=>before.errors.includes(key))
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const read=name=>score(...['jsonl','out'].map(ext=>new URL('f07/'+name+'.'+ext,import.meta.url)))
  const before=read('before'), after=read(process.argv[2]??'seventh'), independent=read('independent')
  const passed=improves(before,after)
  console.log(JSON.stringify({before,after,independent,passed},null,2))
  if(!passed) process.exitCode=1
}
