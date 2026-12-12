import { assert, brief, distinct, group, id, line, linked, normalized, record, references } from './common.mjs'

export function actionsBrief(original, scenarios, assessments, decisions) {
  const eligible = new Set(decisions.filter(row => row.status === 'expand').map(row => row.scenarioId))
  return brief(5, original, {
    scenarios:scenarios.filter(row => eligible.has(row.id)),
    assessments:assessments.filter(row => eligible.has(row.scenarioId))
  }, [
    'Suggest up to six distinct next actions per listed scenario, not for set-aside branches. Keep the parent condition explicit.',
    'Name a feasible actor, the action, what must be true, and how it follows from this scenario.',
    'Keep alternatives open; do not pick or execute one. If none can be proposed, name the blocker or missing fact.'
  ], {byScenario:[{scenarioId:'s1', actions:[{id:'a1', actor:'...', action:'...', condition:'...',
    why:'...', contextRefs:[]}], stopReason:null}]})
}

export function checkActions(request, reply) {
  linked(request, reply, ['byScenario'])
  const expected = request.inputs.scenarios.map(s => s.id)
  group(reply.byScenario, expected.length, expected.length, 'scenario action groups')
  distinct(reply.byScenario.map(x => x?.scenarioId), 'scenario action groups')
  for (const row of reply.byScenario) {
    record(row, ['scenarioId', 'actions', 'stopReason'])
    assert(expected.includes(row.scenarioId), 'action parent is not eligible')
    group(row.actions, 0, 6, 'actions per scenario')
    if (row.actions.length) assert(row.stopReason === null, 'unexpected action stop reason')
    else line(row.stopReason, 'action stop reason')
    for (const action of row.actions) {
      record(action, ['id','actor','action','condition','why','contextRefs'])
      id(action.id)
      for (const field of ['actor','action','condition','why']) line(action[field], field)
      references(action.contextRefs, request.original.context.map(x => x.id))
    }
    distinct(row.actions.map(x => x.id), 'action IDs in parent')
    distinct(row.actions.map(x => JSON.stringify([normalized(x.actor),normalized(x.action),normalized(x.condition)])),
      'action and condition in parent')
  }
  return reply
}
