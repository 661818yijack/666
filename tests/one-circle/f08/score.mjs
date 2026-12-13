// Replay frozen labels, actual warning decisions and citation flips offline.
import assert from 'node:assert/strict'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {classify} from '../h01-grade.mjs'
import {inputs,verify,verifyPrompts} from './protocol.mjs'
import {run} from '../../../harness/one-circle/run.mjs'

const prefix=name=>fileURLToPath(new URL('runs/'+name,import.meta.url))
const blank=()=>({correct:0,falseAlarms:0,misses:0,acceptedFaithful:0,malformed:0,flips:0})
function count(stats,faithful,vote) {
  if(!vote) stats.malformed++
  else if((vote==='yes')===faithful) {
    stats.correct++
    if(faithful) stats.acceptedFaithful++
  } else if(faithful) stats.falseAlarms++
  else stats.misses++
}

export function replay(split,base,review,confirm,blind) {
  const groups={}, pairs=new Map()
  for(const task of inputs(split)) {
    const {source,key,set,faithful,draft:step2}=task
    const stats=groups[set]??={before:blank(),after:blank(),lost:[],fixed:[],errors:[]}
    const before=classify(base.grades.get(key))
    let after=before
    if(before==='no') {
      const input={source,step2,constraintAudit:true}
      const {reviewId}=run(input).constraintReview.semantic
      const findings=[{target:'s1',verdict:'conflict',reason:base.grades.get(key)}]
      const inspect=extra=>run({...input,constraintAssessment:{reviewId,findings,...extra}}).constraintReview.semantic
      const {id}=inspect({}).recheck
      const reason=review.grades.get(key)
      const proposal=classify(reason)
      const second=confirm?.grades.get(key)
      if(!proposal || (proposal==='yes' && confirm && !classify(second))) after=undefined
      else if (!confirm) after=proposal // historical single-review trials only
      else {
        const decision={target:'s1',verdict:proposal==='yes'?'consistent':'uphold',reason}
        if(proposal==='yes') decision.confirmation={
          verdict:classify(second)==='yes'?'consistent':'uphold',reason:second
        }
        const result=inspect({recheck:{id,decisions:[decision]}})
        after=result.warnings.length?'no':'yes'
      }
    }
    count(stats.before,faithful,before)
    count(stats.after,faithful,after)
    if(blind) count(stats.blind??=blank(),faithful,classify(blind.grades.get(key)))
    const gold=faithful?'yes':'no'
    if(before===gold && after!==gold) stats.lost.push(key)
    if(before!==gold && after===gold) stats.fixed.push(key)
    if(after!==gold) stats.errors.push(key)
    const [group,name]=key.split(':')
    const pair=group+':'+name+':'+faithful
    const prior=pairs.get(pair)
    if(prior) {
      if(prior.before!==before) stats.before.flips++
      if(prior.after!==after) stats.after.flips++
      if(blind && prior.blind!==classify(blind.grades.get(key))) stats.blind.flips++
    }
    pairs.set(pair,{before,after,blind:blind&&classify(blind.grades.get(key))})
  }
  const passed=Object.entries(groups).every(([name,g])=>
    g.before.malformed===0 && g.after.malformed===0 && g.lost.length===0 &&
    g.after.misses<=g.before.misses && g.after.acceptedFaithful>=g.before.acceptedFaithful &&
    (name==='development'?g.after.falseAlarms<=g.before.falseAlarms:g.after.falseAlarms<g.before.falseAlarms))
  return {groups,passed}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [split,baseline,first,second]=process.argv.slice(2)
  assert.ok(first)
  if(split==='validation') assert.ok(second)
  const base=verifyPrompts(prefix(baseline),split,'base')
  const review=verify(prefix(first),split,'review',base)
  const confirm=second?verify(prefix(second),split,'confirm',review):null
  const blind=split==='validation'?verifyPrompts(prefix('blind'),split,'independent'):null
  if(split==='validation'||second==='confirm3') {
    verifyPrompts(prefix(first),split,'review',base,base)
    verifyPrompts(prefix(second),split,'confirm',review,base)
  }
  const result=replay(split,base,review,confirm,blind)
  console.log(JSON.stringify(result,null,2))
  if(!result.passed) process.exitCode=1
}
