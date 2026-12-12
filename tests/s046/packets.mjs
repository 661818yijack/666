import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
export const json=file=>JSON.parse(read(file))
export const sha=text=>createHash('sha256').update(text).digest('hex')
export const cases=json('cases.json')
export const protocol=json('protocol.json')
export const calibration={case:'P',mode:'F',question:'Determine ticket cost.',facts:'Each ticket is RM5. No discounts.',root:'We buy three tickets.',proposals:[['X2','The total is RM15.'],['W6','Look up the posted ticket price.']]}
export const links=c=>c.proposals.map(([id,candidate,p])=>({
  id,candidate,parent:p?c.proposals.find(([i])=>i===p)[1]:c.root,mode:c.mode,origin:c.origin
}))
export function packets(c,arm){
  const groups=Map.groupBy(links(c),l=>l.parent)
  return [...groups].flatMap(([parent,children])=>(arm==='Full'?children.map(x=>[x]):[children]).map(block=>{
    const item={mode:c.mode,question:c.question,facts:c.facts,earlierObservation:c.origin,parent,
      candidates:block.map(({id,candidate})=>({id,candidate}))}
    const input=protocol.instruction+'\n'+JSON.stringify(item)
    return {case:c.case,arm,ids:block.map(x=>x.id),input,sha256:sha(input)}
  }))
}
export function schedule(){
  return cases.flatMap((c,i)=>(i%2===0?['Full','Compact']:['Compact','Full']).flatMap(arm=>packets(c,arm)))
}
export function parse(text,ids){
  let rows
  try {rows=JSON.parse(text)} catch {return {errors:['not JSON'],rows:[]}}
  if(!Array.isArray(rows))return {errors:['not an array'],rows:[]}
  const errors=[],good=[]
  for(const id of ids){
    const matched=rows.filter(r=>r?.id===id)
    const r=matched[0]
    if(matched.length!==1 || Object.keys(r).sort().join()!=='basis,id,relation' ||
      !['cause','effect','peer','check','repeat','pivot','unknown'].includes(r.relation) ||
      typeof r.basis!=='string'||!r.basis.trim()||/^(END|NONE|NULL)$/i.test(r.basis.trim()) ||
      r.basis.trim().split(/\s+/).length>protocol.limits.basisWords) errors.push('invalid row '+id)
    else good.push(r)
  }
  if(rows.some(r=>!ids.includes(r?.id)))errors.push('unregistered ID')
  if(rows.map(r=>r?.id).join()!==ids.join())errors.push('sequence mismatch')
  return {errors,rows:good}
}
