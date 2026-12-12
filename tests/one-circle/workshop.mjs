import {run} from '../../harness/one-circle/run.mjs'

export const input = {source:{
  prompt:'In a workshop, what could happen after we discuss the product vision? Explore options, do not decide for us.',
  context:[{id:'workshop',text:'The product owner is present and a scribe is available. There is no written vision yet.'}],
  intent:{WHAT:'Explore what could follow the product vision discussion.',WHY:null,UNCERTAINTY:['Whether participants agree.']}
}}

// Hand-authored demonstration. Probabilities are illustrative, not measured.
const outcomes = rows=>rows.map(([category,consequence,why,assumption=null])=>
  ({category,consequence,why,assumption,probabilityBp:null,contextRefs:[]}))
export function buildExample() {
  const example = structuredClone(input), requests = []
  const next = () => {
    const request = run(example).request
    requests.push(request)
    return request.inputId
  }
  example.step2 = {inputId:next(), stopReason:null, scenarios:[
    {id:'agree',scenario:'Participants agree verbally on a usable vision.',
      condition:'Product owner and attendees agree on audience and purpose.',contextRefs:['workshop']},
    {id:'disagree',scenario:'Participants disagree over the intended audience.',
      condition:'Two incompatible audiences remain after discussion.',contextRefs:[]},
    {id:'defer',scenario:'The discussion is deferred before a view is formed.',
      condition:'An unrelated blocker consumes the available workshop time.',contextRefs:[]}
  ]}
  example.step3 = {inputId:next(),assessments:[
    {scenarioId:'agree',possibility:'plausible',probabilityBp:6000,why:'Illustrative judgment only: an owner can clarify the goal.',
      when:'By workshop close',basis:'judgment',contextRefs:['workshop']},
    {scenarioId:'disagree',possibility:'plausible',probabilityBp:3500,why:'Illustrative judgment only: no written vision aligns the group yet.',
      when:'By workshop close',basis:'judgment',contextRefs:['workshop']},
    {scenarioId:'defer',possibility:'plausible',probabilityBp:null,why:'No evidence about competing agenda items.',
      when:'By workshop close',basis:'unknown',contextRefs:[]}
  ]}
  example.step5 = {inputId:next(), byScenario:[{scenarioId:'agree',stopReason:null,actions:[
    {id:'write',actor:'Workshop scribe',action:'Record the agreed audience and intended outcome.',
      condition:'Verbal agreement has been reached and the scribe remains available.',
      why:'Make the unwritten vision reviewable.',contextRefs:['workshop']},
    {id:'confirm',actor:'Product owner',action:'Read the agreement back for confirmation.',
      condition:'Verbal agreement has been reached and attendees are still present.',
      why:'Check the group shares the same interpretation before moving on.',contextRefs:['workshop']}
  ]}]}
  example.step6 = {inputId:next(),byAction:[
    {scenarioId:'agree',actionId:'write',when:'At the next requirements discussion',stopReason:null,outcomes:outcomes([
      ['Best','A reviewed written vision gives requirements a clear audience and outcome.','The draft faithfully records the agreement and attendees confirm it.'],
      ['Good','The team starts audience-independent requirements with a small wording note open.','The document preserves the agreement but has a minor ambiguity.'],
      ['Average','The team has a draft but waits for routine confirmation.','The record exists without signoff.'],
      ['Bad','An omitted audience detail blocks audience-specific requirements.','The written version is incomplete.'],
      ['Worst','A conflicting audience is put in the record and the vision must be reopened.','The draft does not preserve the verbal decision.']
    ])},
    {scenarioId:'agree',actionId:'confirm',when:'At the next requirements discussion',stopReason:null,outcomes:outcomes([
      ['Best','The owner confirms the same outcome and the group assigns a scribe to record it.','Read-back catches no material mismatch.'],
      ['Good','Attendees confirm the audience but ask the owner to refine one success phrase.','Read-back isolates a small wording issue.'],
      ['Average','Most attendees confirm but an absent stakeholder is still needed.','Read-back provides useful provisional agreement.'],
      ['Bad','Different interpretations emerge and audience-specific drafting is paused.','Read-back exposes genuine disagreement.'],
      ['Worst','Key attendees no longer agree on the purpose and the workshop must revisit vision.','There was no durable underlying agreement.']
    ])}
  ]}
  return {example,requests}
}
if (process.argv.includes('--print')) console.log(JSON.stringify(buildExample().example,null,2))
