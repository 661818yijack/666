// Independent full-trace scorer. Each word visits a set of gold transitions.
// A single incorrect destination in that set breaks the candidate trace.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const events='abcd', self='000011112222333344445555'
function flatten(rows,partial=false) {
  assert(rows.length===6 && rows.every(row=>row.length===4))
  const cells=rows.map(row=>Array.from(row).join('')).join('')
  assert((partial ? /^[0-5?]{24}$/ : /^[0-5]{24}$/).test(cells))
  return cells
}
function difference(a,b) {
  let mask=0
  for(let i=0;i<24;i++) if(a[i]!==b[i]) mask |= 1<<i
  return mask
}
function paths(gold,lengths,probe='') {
  const masks=[]
  function visit(state,mask,n) {
    if(!n) { masks.push(mask); return }
    for(let i=state*4;i<state*4+4;i++) visit(+gold[i],mask|(1<<i),n-1)
  }
  for(const n of lengths) visit(0,0,n)
  let state=0, mask=0
  for(const [j,event] of Array.from(probe).entries()) {
    const i=4*state+events.indexOf(event)
    mask |= 1<<i
    state=+gold[i]
    if(j>=3) masks.push(mask)
  }
  return masks
}
const cells=mask=>Array.from({length:24},(_,i)=>i).filter(i=>mask&(1<<i))
  .map(i=>Math.floor(i/4)+events[i%4])
const map=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v)]))
const count=mask=>cells(mask).length

export function evaluate(task,runs=[]) {
  const gold=flatten(task.gold), analog=flatten(task.analog), partial=flatten(task.partial,true)
  const known=difference(partial,'?'.repeat(24))
  const filled=Array.from(partial,(x,i)=>x==='?'?self[i]:x).join('')
  assert(/^[abcd]{6}$/.test(task.probe))
  const reached=new Set([0])
  for(let i=0;i<5;i++) for(const s of [...reached]) for(let e=0;e<4;e++) reached.add(+gold[4*s+e])
  const active=paths(gold,[1,2,3],task.probe), hidden=paths(gold,[7])
  const a=active.reduce((x,y)=>x|y), h=hidden.reduce((x,y)=>x|y)
  const coverage={active:a,hidden:h,both:a&h,active_only:a&~h,hidden_only:h&~a}
  const conflicts={analog_gold:difference(analog,gold),partial_gold:known&difference(partial,gold),
    analog_partial:known&difference(analog,partial)}
  const baseline=difference(self,gold)
  function score(table) {
    const wrong=difference(table,gold), result={}
    for(const [name,masks] of Object.entries({active,hidden})) {
      result[name]=masks.filter(m=>!(m&wrong)).length
      result['lost_'+name]=masks.filter(m=>(m&wrong) && !(m&baseline)).length
    }
    return result
  }
  return {id:task.id,reachable_count:reached.size,reachable_states:[...reached].sort(),
    active_tests:active.length,hidden_tests:hidden.length,coverage:map(coverage,count),
    covered_cells:map(coverage,cells),partial_count:count(known),partial_cells:cells(known),
    partial_coverage:map(coverage,m=>count(m&known)),conflicts:map(conflicts,count),
    conflicting_cells:map(conflicts,cells),scores:map({self,analog,partial:filled,reference:gold},score),
    runs:runs.map(r=>({run:r.run,...score(flatten(r.table))}))}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const read=p=>JSON.parse(readFileSync(p))
  const tasks=read(process.argv[2] ?? new URL('tasks.json',import.meta.url))
  const rows=process.argv[3]?read(process.argv[3]):[]
  const ids=new Set(tasks.map(t=>t.id))
  assert(ids.size===tasks.length && rows.every(r=>ids.has(r.id)),'Duplicate task or unknown run')
  console.log(JSON.stringify(tasks.map(t=>evaluate(t,rows.filter(r=>r.id===t.id))),null,2))
}
