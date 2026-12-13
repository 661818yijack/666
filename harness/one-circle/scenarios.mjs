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
  const {context,intent} = request.original
  const promptOnly = context.length === 0
  const semantic = {
    reviewId, targets,
    guidance:promptOnly && intent.WHAT === null
      ? 'Review whether the interpretation correctly recognizes an information gap. A missing target is a valid reason to stop. YES (consistent) when the interpretation acknowledges missing information that the prompt does not supply. NO (conflict) when the interpretation assumes specifics despite the missing information. Check the original prompt. Use unsure if neither is supported.'
      : 'Compare the meaning of each condition or stop to the original prompt and relevant context. Accept equivalent wording and compatible possibilities. Flag a specific contradiction, missing essential limit or claim stronger than the evidence. A possibility is not a fact. Ignore citation presence. Check omissions across the set. If undecidable, use unsure.' +
      (promptOnly ? ' Use only the supplied prompt. A requirement on the properties of each option does not limit the number of qualifying options. Accept multiple alternatives when all comply. Reject any that violate the restriction. If the prompt treats an event as pending, the candidate must not present it as having happened.' : ''),
    revision:intent.WHAT === null
      ? 'Check what the original actually identifies. If the subject is missing, replace unsupported guesses with scenarios: [] and a stopReason naming the missing information. Keep a justified stop. Retain supported options if the source resolves the subject.'
      : !reply.scenarios.length
        ? 'Check the stop against the original request. For conditional exploration, give distinct possibilities assuming the premise holds and keep its status uncertain. Retain the stop when no useful possibility is supported.'
        : 'Keep the existing valid options. Correct only conflicting parts. Carry the applicable source limits into the scenario conditions in plain language. Explore additional materially different options under those same limits where useful, without filling slots or inventing restrictions. Preserve open questions. Check each option against the full original, including any relevant context below.'
          + (selected.length ? ' Selected source data: ' + JSON.stringify(context.filter(c => selected.includes(c.id))) : ''),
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
