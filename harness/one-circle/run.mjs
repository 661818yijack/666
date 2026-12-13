import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {assert, bp, record, source} from './common.mjs'
import {constraintBrief, constraintReview} from './scenarios.mjs'
import {assessmentBrief, checkAssessments} from './assess.mjs'
import {filterScenarios} from './filter.mjs'
import {actionsBrief, checkActions} from './actions.mjs'
import {outcomesBrief, checkOutcomes} from './outcomes.mjs'

export function parseRun(raw) {
  const result = JSON.parse(raw)
  // JSON.parse checks syntax first; walk object delimiters and decoded field names
  // so a second copy of a key never silently overrides the first.
  const stack = []
  for (const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/gs)) {
    if (token === '{') stack.push(new Set())
    else if (token === '}') stack.pop()
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1))
      assert(!stack.at(-1).has(key), 'duplicate JSON key: ' + key)
      stack.at(-1).add(key)
    }
  }
  return result
}

// Recompute the first circle in order from the full supplied input and replies.
// Nothing here calls a model, executes a suggested action, or opens a new circle.
export function run(input) {
  record(input, ['source'], ['constraintAssessment','constraintAudit','constraintRefs','thresholdBp', 'step2', 'step3', 'step5', 'step6'])
  const original = source(input.source)
  if (Object.hasOwn(input,'thresholdBp')) bp(input.thresholdBp,'threshold')
  const stages = {}
  let review
  const advice = () => review ? {constraintReview:review} : {}
  const missing = (step, request) => ({status:'needs_reply', step, request, stages,...advice()})
  const rejectsLater = (step,...keys) =>
    assert(keys.every(key => !Object.hasOwn(input,key)), 'reply supplied before step ' + step + ' was cleared')
  const skip = (reason) => ({status:'skipped', reason})
  const done = () => ({status:'review_required', decision:'open', original, stages,...advice()})
  const {constraintAudit:audit = false, constraintAssessment:assessment} = input
  assert(typeof audit === 'boolean','constraintAudit must be boolean')
  const q2 = constraintBrief(original,input.constraintRefs)
  if (!Object.hasOwn(input,'step2')) {
    rejectsLater(2,'constraintAssessment','step3','step5','step6')
    return missing(2,q2)
  }
  const s2 = input.step2
  review = constraintReview(q2,s2,{audit,assessment})
  stages[2] = s2
  if (!s2.scenarios.length) {
    rejectsLater(2,'step3','step5','step6')
    stages[3] = skip('No first scenarios')
    stages[4] = filterScenarios([],[],input.thresholdBp)
    stages[5] = skip('No eligible scenarios')
    stages[6] = skip('No actions')
    return done()
  }
  const q3 = assessmentBrief(original,s2.scenarios)
  if (!Object.hasOwn(input,'step3')) {
    rejectsLater(3,'step5','step6')
    return missing(3,q3)
  }
  const s3 = checkAssessments(q3,input.step3)
  stages[3] = s3
  const s4 = filterScenarios(s2.scenarios,s3.assessments,input.thresholdBp)
  stages[4] = s4
  const q5 = actionsBrief(original,s2.scenarios,s3.assessments,s4.decisions)
  if (!q5.inputs.scenarios.length) {
    rejectsLater(5,'step5','step6')
    stages[5] = skip('No eligible scenarios')
    stages[6] = skip('No actions')
    return done()
  }
  if (!Object.hasOwn(input,'step5')) {
    rejectsLater(5,'step6')
    return missing(5,q5)
  }
  const s5 = checkActions(q5,input.step5)
  stages[5] = s5
  const q6 = outcomesBrief(original,q5,s5)
  if (!q6.inputs.actions.length) {
    rejectsLater(6,'step6')
    stages[6] = skip('No actions')
    return done()
  }
  if (!Object.hasOwn(input,'step6')) return missing(6,q6)
  stages[6] = checkOutcomes(q6,input.step6)
  return done()
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = parseRun(new TextDecoder('utf8',{fatal:true}).decode(readFileSync(0)))
    console.log(JSON.stringify(run(input),null,2))
  } catch (error) {
    console.error(JSON.stringify({status:'invalid', reason:error.message}))
    process.exitCode = 1
  }
}
