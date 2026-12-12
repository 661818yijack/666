// Rules for the frozen synthetic facts. Only these exact parent and child
// bindings are executable. No labels or review outputs are read here.
import {cases,links} from './packets.mjs'
const byId=new Map(cases.flatMap(links).map(x=>[x.id,x]))
const sizes=[43,11], limit=50
const selected=8, each=3, available=20
const header=['name','amount']
const policy=new Map([
  ['K7',()=>selected*each===24],
  ['Y2',()=>selected*each>available],
  ['N9',()=>sizes.reduce((a,b)=>a+b,0)===54 && 54>limit],
  ['H6',()=>sizes[0]+sizes[1]===54],
  ['A2',()=>!header.includes('date')],
  ['V8',()=>5>=4]
])
export function verify(x){
  const source=byId.get(x.id)
  if(!source || source.mode!==x.mode || source.parent!==x.parent || source.candidate!==x.candidate) return false
  return policy.get(x.id)?.()===true
}
