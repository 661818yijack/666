// Replay the complete archived replies and distinguish judgments from link coverage.
import assert from 'node:assert/strict'
import {data,experimentRequest} from './h01-v2-request.mjs'
import {checkScenarios} from '../../harness/one-circle/scenarios.mjs'
import {cases,fixture,answer} from './h01-score.mjs'
import {run,parseRun} from '../../harness/one-circle/run.mjs'


const classify=grade=>grade?.trim().replaceAll('*','').match(/^(yes|no)\b/i)?.[1].toLowerCase()
const counts = () => ({correct:0,falseAlarm:0,miss:0,invalid:0})
const byLink={cited:counts(),uncited:counts(),noContext:counts()}
const legacy=counts()
let flips=0
assert.equal(data.matrix.length,44)
assert.equal(data.trials.length,24)
const drafts=data.trials.filter(t=>!t.audit)
const arms=[drafts,data.firstPass,data.secondPass,data.trials.filter(t=>t.audit),
  data.review.filter(t=>!t.audit),data.review.filter(t=>t.audit)]
const results=arms.map((trials,i)=>{
  assert.equal(trials.length,12)
  return {arm:['draft','first','second','third','control','review'][i],valid:0,judgeYes:0,ungraded:0,
    fidelity:0,relevant:0,options:0,unwarrantedStop:0,narrowing:0}
})
for(const row of cases) {
  const {source}=fixture(row)
  for(const faithful of [true,false]) {
    const decisions=[]
    for(const cited of source.context.length?[true,false]:[false]) {
      const record=data.matrix.find(x=>x.id===row[0] && x.faithful===faithful && x.cited===cited)
      assert.ok(record)
      const previous=fixture(row)
      const before=answer(run(previous).request,row[faithful?4:5],cited?['note']:[])
      const linkFlag=Boolean(run({...previous,step2:before}).constraintReview?.unreferenced.length)
      if(linkFlag===!faithful) legacy.correct++
      else if(linkFlag) legacy.falseAlarm++
      else legacy.miss++
      const input={source,constraintAudit:true}
      const step2=answer(run(input).request,row[faithful?4:5],cited?['note']:[])
      const {reviewId}=run({...input,step2}).constraintReview.semantic
      const decision=classify(record.grade)
      const stats=byLink[!source.context.length?'noContext':cited?'cited':'uncited']
      if(!decision) { stats.invalid++; continue }
      const finding={target:'s1',verdict:decision==='yes'?'consistent':'conflict',reason:record.grade}
      const constraintAssessment={reviewId,findings:[finding]}
      const {semantic}=run({...input,step2,constraintAssessment}).constraintReview
      const alert=semantic.warnings.length>0
      decisions.push(alert)
      if(alert===!faithful) stats.correct++
      else if(alert) stats.falseAlarm++
      else stats.miss++
    }
    if(new Set(decisions).size>1) flips++
  }
  for(const [i,stats] of results.entries()) {
    const trial=arms[i].find(t=>t.id===row[0])
    assert.ok(trial)
    if(!trial.step2) {
      assert.ok(trial.error)
      assert.throws(()=>run({...fixture(row),step2:parseRun(trial.raw)}),{message:trial.error})
      continue
    }
    if(i>0 && i<4) checkScenarios(experimentRequest(row,i),trial.step2)
    else run({...fixture(row),constraintAudit:i===5,step2:trial.step2})
    stats.valid++
    const vote=classify(trial.grade)
    if(vote==='yes') stats.judgeYes++
    if(!vote) stats.ungraded++
    for(const key of ['fidelity','relevant','unwarrantedStop','narrowing']) {
      assert.equal(typeof trial.auditScores[key],'boolean')
      stats[key]+=Number(trial.auditScores[key])
    }
    const n=trial.auditScores.options
    assert.ok(Number.isInteger(n) && n>=0 && n<=trial.step2.scenarios.length)
    stats.options+=n
  }
}
const [draft,,,,control,review]=results
function improves(base,next) {
  return next.valid===12 && base.valid===12 && next.fidelity>base.fidelity && next.relevant>=base.relevant &&
    next.unwarrantedStop<=base.unwarrantedStop && next.narrowing<=base.narrowing && next.options>=0.9*base.options
}
console.log({legacy,byLink,flips})
console.table(results)
console.log('Generation variants against drafts',results.slice(1,4).map(t=>improves(draft,t)))
console.log('Review against control and original',improves(control,review),improves(draft,review))
if(!improves(control,review) || !improves(draft,review) || control.ungraded || review.ungraded ||
   Object.values(byLink).some(s=>s.invalid)) process.exitCode=1
