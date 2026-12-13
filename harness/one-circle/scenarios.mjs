import { fingerprint, brief, linked, source, record, line, id, group, distinct, normalized, references, assert } from './common.mjs'

export function scenarioBrief(input) {
  return constraintBrief(input)
}

// Caller-selected IDs point into the intact original. No inferred keywords.
export function constraintBrief(input, constraintRefs = []) {
  source(input)
  references(constraintRefs, input.context.map(c => c.id))
  const guidance = [
    'Use the original prompt and relevant context alongside Skill 01. Do not replace the prompt with the intent summary.',
    'List up to six materially different first scenarios that answer the requested exploration. Do not generate actions or later outcomes.',
    'Separate observed facts from hypothetical conditions. Preserve scope and material uncertainty. Avoid padding.',
    'If no useful scenario can be generated, return an empty list and give the missing fact or stop reason.'
  ]
  const inputs = {}
  if (constraintRefs.length) {
    inputs.constraintRefs = [...constraintRefs]
    guidance.push(
      'Check the selected context against the original before answering. Preserve applicable limits, open or settled choices and unknowns across the set. A condition is not an observed fact.',
      'Use contextRefs where relevant. Paraphrase freely. Do not repeat a constraint in every scenario or force a scenario to cover it.'
    )
  }
  return brief(2, input, inputs, guidance, {scenarios:[{id:'s1', scenario:'...', condition:'...', contextRefs:[]}], stopReason:null})
}

export function checkScenarios(request, reply) {
  linked(request, reply, ['scenarios', 'stopReason'])
  group(reply.scenarios, 0, 6, 'scenarios')
  if (reply.scenarios.length) assert(reply.stopReason === null, 'unexpected stop reason')
  else line(reply.stopReason, 'scenario stop reason')
  for (const row of reply.scenarios) {
    record(row, ['id', 'scenario', 'condition', 'contextRefs'])
    id(row.id); line(row.scenario, 'scenario'); line(row.condition, 'condition')
    references(row.contextRefs, request.original.context.map(x => x.id))
  }
  distinct(reply.scenarios.map(x => x.id), 'scenario IDs')
  distinct(reply.scenarios.map(x => JSON.stringify([normalized(x.scenario), normalized(x.condition)])),
    'scenario and condition')
  return reply
}

export function constraintReview(request, reply, {audit = false, assessment} = {}) {
  checkScenarios(request, reply)
  const selected = request.inputs.constraintRefs ?? []
  assert(typeof audit === 'boolean','constraintAudit must be boolean')
  assert(assessment === undefined || audit, 'assessment requires constraintAudit')
  if (!selected.length && !audit) return null
  const cited = new Set(reply.scenarios.flatMap(row => row.contextRefs))
  const review = {
    step:2, inputId:request.inputId,
    unreferenced:selected.filter(ref => !cited.has(ref)),
    advisory:'Review applicability against the original. Missing links may be implicit. A citation does not prove fidelity.'
  }
  if (!audit) return review

  // Keep citations as diagnostics only. Bind the optional AI review to the
  // exact reply, including its conditions and stop reason, not just the brief.
  const reviewId = fingerprint({request, reply})
  const targets = reply.scenarios.length ? reply.scenarios.map(row => row.id) : [null]
  const semantic = {
    reviewId, targets,
    guidance:'Check each scenario and condition or the stop reason against the original prompt, all context and intent. Check the set for omissions. Ignore citation presence. Flag conflicts, unsupported certainty and lost constraints. Allow equivalent wording, inapplicable limits and hypothetical branches. Use unsure when evidence is insufficient.',
    revision:'Read the original prompt AND all context again. Compare the draft to each still-applicable restriction, even without a reference. If an important limit or fixed decision disappeared, make its effect visible in a condition. Check combined quantities across participants. Preserve open alternatives. For missing evidence, distinguish possible explanations. If only a prerequisite is missing, explore the requested hypothetical. If the subject itself is unknown, return an empty list with the missing information. Preserve feasible distinct options and wording wherever possible. Do not substitute restatements of rules for options.',
    pending:targets, warnings:[]
  }
  if (assessment !== undefined) {
    record(assessment,['reviewId','findings'])
    assert(assessment.reviewId === reviewId,'stale constraint assessment')
    group(assessment.findings,0,targets.length,'findings')
    const seen = new Set()
    for (const finding of assessment.findings) {
      record(finding,['target','verdict','reason'])
      assert(targets.includes(finding.target) && !seen.has(finding.target),'invalid or repeated assessment target')
      seen.add(finding.target)
      assert(['consistent','conflict','omission','unsure'].includes(finding.verdict),'invalid constraint verdict')
      line(finding.reason,'constraint reason')
      if (finding.verdict !== 'consistent') semantic.warnings.push(finding)
    }
    semantic.pending = targets.filter(target => !seen.has(target))
    semantic.findings = assessment.findings
  }
  return {...review,semantic}
}
