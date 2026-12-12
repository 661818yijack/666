import { assert, bp, distinct } from './common.mjs'

export const defaultThresholdBp = 5000

// Applies to first scenarios, never to actions or outcomes. Preserve every row.
export function filterScenarios(scenarios, assessments, thresholdBp = defaultThresholdBp) {
  bp(thresholdBp, 'threshold')
  assert(scenarios.length === assessments.length, 'assessment coverage mismatch')
  distinct(assessments.map(row => row.scenarioId), 'scenario assessments')
  const decisions = scenarios.map(scenario => {
    const row = assessments.find(x => x.scenarioId === scenario.id)
    assert(row, 'missing scenario assessment')
    const n = row.probabilityBp
    if (n !== null) bp(n, 'probability')
    const [status, reason] = row.possibility === 'ruled_out' ? ['ruled_out', 'incompatible_with_conditions']
      : row.possibility === 'unknown' || n === null ? ['unresolved', 'missing_basis']
      : n < thresholdBp ? ['set_aside', 'below_threshold'] : ['expand', 'at_or_above_threshold']
    return {scenarioId:scenario.id, status, reason, probabilityBp:n}
  })
  return {thresholdBp, decisions}
}
