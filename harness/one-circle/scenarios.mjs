import { brief, linked, source, record, line, id, group, distinct, normalized, references, assert } from './common.mjs'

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

export function constraintReview(request, reply) {
  checkScenarios(request, reply)
  const selected = request.inputs.constraintRefs ?? []
  if (!selected.length) return null
  const cited = new Set(reply.scenarios.flatMap(row => row.contextRefs))
  return {
    step:2, inputId:request.inputId,
    unreferenced:selected.filter(ref => !cited.has(ref)),
    advisory:'Review applicability against the original. Missing links may be implicit. A citation does not prove fidelity.'
  }
}
