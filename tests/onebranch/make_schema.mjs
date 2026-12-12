import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const object = properties => ({type:'object', properties, required:Object.keys(properties), additionalProperties:false})
const array = (items, minItems=1, maxItems=6) => ({type:'array',items,minItems,maxItems,uniqueItems:true})
const nullable = value => ({anyOf:[value,{type:'null'}]})
const integer = maximum => ({type:'integer',minimum:0,maximum})
const text = {type:'string',pattern:'\\S'}
const phase = {enum:['Vision','Requirements','Use Cases']}
const stop = object({
  code:{enum:['goal_reached','missing_evidence','no_feasible_action','insufficient_basis','blocked','repeated_state']},
  reason:text, support:text, remaining:text, resume:text
})
const estimate = {bp:integer(10000),why:text,uncertainty:text}
function actions(saved=false) {
  const item = object({...(saved ? {id:text} : {}),action:text,...estimate,bp:nullable(estimate.bp)})
  item.properties.cost = text // optional
  return array(item)
}
function outcomes(names, saved=false) {
  const category = {enum:names ?? ['Best','Average','Worst']}
  const item = object({...(saved ? {id:text} : {}),category,change:text,phase,...estimate})
  const n = category.enum.length
  const result = array(item,n,n)
  if (names) result.allOf = names.map(name => ({
    contains:{properties:{category:{const:name}}},minContains:1,maxContains:1
  }))
  return result
}
function response(names) {
  const common = {when:text,assumption:text,actions:actions()}
  return {oneOf:[object({...common,target:text,outcomes:outcomes(names)}),object({...common,stop}),object({stop})]}
}
const state = object({
  id:text,level:integer(6),parent:nullable(text),parentHash:nullable(text),scenario:text,phase,
  incoming:nullable(object({action:text,outcome:text})),assumptions:array(text,0),hypothetical:{type:'boolean'}
})
const ref = key => ({$ref:'#/$defs/'+key})
export function generate(version) {
  const transition = object({parent:text,actions:actions(true),selectedAction:text,outcomes:outcomes(null,true),
    selectedOutcome:text,when:text,assumption:text,child:state})
  const defs = {response:response(),state,transition,stop}
  if (version === 'v2') {
    defs.response = {anyOf:[ref('early'),ref('late')]}
    delete transition.properties.outcomes
    transition.properties.outcomes = {}
    transition.oneOf = []
    for (const [group,names,levels] of [
      ['early',['Good','Average','Bad'],[1,2,3]],
      ['late',['Best','Good','Average','Bad','Worst'],[4,5,6]]
    ]) {
      defs[group] = response(names)
      defs[group+'Transition'] = outcomes(names,true)
      transition.oneOf.push({properties:{
        child:{properties:{level:{enum:levels}}},outcomes:ref(group+'Transition')
      }})
    }
  } else if (version !== 'v1') throw Error('unknown schema')
  return {$schema:'https://json-schema.org/draft/2020-12/schema',$defs:defs,...ref('response')}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const v of ['v1','v2']) writeFileSync(new URL(v+'.schema.json',import.meta.url),JSON.stringify(generate(v),null,2)+'\n')
}
