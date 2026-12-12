import { assert, bp, brief, distinct, group, line, linked, normalized, record, references } from './common.mjs'

export const categories = Object.freeze(['Best','Good','Average','Bad','Worst'])
const actionKey = (parent, action) => JSON.stringify([parent,action])

export function outcomesBrief(original, actionRequest, actionReply) {
  const actions = actionReply.byScenario.flatMap(group => group.actions.map(action =>
    ({scenarioId:group.scenarioId, action})))
  return brief(6, original, {...actionRequest.inputs, actions}, [
    'For each listed action, give Best, Good, Average, Bad and Worst at one shared checkpoint for that action.',
    'Condition the consequence on the specific scenario and action. Preserve and identify assumptions. Do not claim hypothetical consequences have occurred.',
    'Only quantify outcomes when you can justify a mutually exclusive and exhaustive partition. Use null instead of false precision; report a blocker if five useful alternatives cannot be distinguished.',
    'Do not select or execute an action or expand a second circle.'
  ], {byAction:[{scenarioId:'s1',actionId:'a1',when:'...',stopReason:null,
    outcomes:[{category:'Best',consequence:'...',why:'...',assumption:null,probabilityBp:null,contextRefs:[]}]}]})
}

export function checkOutcomes(request, reply) {
  linked(request, reply, ['byAction'])
  const expected = request.inputs.actions.map(x => actionKey(x.scenarioId,x.action.id))
  group(reply.byAction, expected.length, expected.length, 'action outcome groups')
  distinct(reply.byAction.map(x => actionKey(x?.scenarioId,x?.actionId)), 'action outcome groups')
  for (const row of reply.byAction) {
    record(row, ['scenarioId','actionId','when','stopReason','outcomes'])
    assert(expected.includes(actionKey(row.scenarioId,row.actionId)), 'unknown action parent')
    if (row.stopReason !== null) {
      line(row.stopReason, 'outcome stop reason')
      group(row.outcomes,0,0,'stopped outcomes')
      assert(row.when === null, 'stopped outcome group must have null horizon')
      continue
    }
    line(row.when,'outcome horizon')
    group(row.outcomes,5,5,'outcomes per action')
    for (const outcome of row.outcomes) {
      record(outcome, ['category','consequence','why','assumption','probabilityBp','contextRefs'])
      assert(categories.includes(outcome.category), 'invalid outcome category')
      line(outcome.consequence,'consequence'); line(outcome.why,'outcome reason')
      if (outcome.assumption !== null) line(outcome.assumption,'outcome assumption')
      if (outcome.probabilityBp !== null) bp(outcome.probabilityBp,'outcome probability')
      references(outcome.contextRefs, request.original.context.map(x => x.id))
    }
    distinct(row.outcomes.map(x => x.category), 'outcome categories')
    distinct(row.outcomes.map(x => normalized(x.consequence)), 'consequences')
    const known = row.outcomes.filter(x => x.probabilityBp !== null)
    const sum = known.reduce((total,x) => total + x.probabilityBp,0)
    assert(sum <= 10000 && (known.length < 5 || sum === 10000),
      'conditional outcome total must fit 10000 (exactly 10000 if all known)')
  }
  return reply
}
