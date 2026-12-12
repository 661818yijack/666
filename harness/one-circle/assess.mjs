import { assert, bp, brief, distinct, group, line, linked, record, references } from './common.mjs'

export function assessmentBrief(original, scenarios) {
  return brief(3, original, {scenarios}, [
    'Assess each scenario against its exact condition. Distinguish plausible, ruled out and unknown.',
    'Estimate probability for the named event and horizon only if there is a basis. Use integer basis points, or null for unknown. Do not force weights to total 10000.',
    'State why and when. Label judgment as judgment. For an evidence-based estimate cite supplied context. Do not treat a reference as proof on its own.'
  ], {assessments:[{scenarioId:'s1', possibility:'plausible|ruled_out|unknown',
    probabilityBp:null, why:'...', when:null, basis:'judgment|evidence|unknown', contextRefs:[]}]})
}

export function checkAssessments(request, reply) {
  linked(request, reply, ['assessments'])
  const expected = request.inputs.scenarios.map(s => s.id)
  group(reply.assessments, expected.length, expected.length, 'assessments')
  distinct(reply.assessments.map(x => x?.scenarioId), 'scenario assessments')
  for (const row of reply.assessments) {
    record(row, ['scenarioId', 'possibility', 'probabilityBp', 'why', 'when', 'basis', 'contextRefs'])
    assert(expected.includes(row.scenarioId), 'unknown scenario for assessment')
    assert(['plausible', 'ruled_out', 'unknown'].includes(row.possibility), 'invalid possibility')
    assert(['judgment', 'evidence', 'unknown'].includes(row.basis), 'invalid estimate basis')
    line(row.why, 'reason')
    references(row.contextRefs, request.original.context.map(x => x.id))
    if (row.when !== null) line(row.when, 'horizon')
    if (row.probabilityBp === null) assert(row.basis === 'unknown', 'unknown probability needs unknown estimate basis')
    else {
      bp(row.probabilityBp, 'probability')
      line(row.when, 'horizon')
      assert(row.basis !== 'unknown', 'numeric probability needs a stated basis')
      assert(row.possibility !== 'unknown', 'unresolved possibility cannot have a numeric probability')
      assert(row.possibility !== 'ruled_out' || row.probabilityBp === 0, 'ruled out scenario cannot have positive probability')
      if (row.basis === 'evidence') assert(row.contextRefs.length > 0, 'evidence basis needs a supplied reference')
    }
  }
  return reply
}
