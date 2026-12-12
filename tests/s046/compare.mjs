// Local replay only. No model requests. Run from the repository root.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {full} from './full.mjs'
import {explore} from '../research/explore.mjs'
import {cases,protocol,links,schedule,parse,read,json,sha} from './packets.mjs'
import {verify} from './verify.mjs'

const labels=json('key.json'), key=new Map(labels.labels.map(x=>[x.id,x]))
const lock=json('lock.json'), actors=['Full','Compact'], conditions=schedule()
const sum=(rs,f)=>rs.reduce((acc,r)=>acc+f(r),0)
const counts=xs=>Object.fromEntries([...new Set(xs)].map(k=>[k,xs.filter(x=>x===k).length]))
const time=x=>Date.parse(x)
const hashLogs={
  Full:'ec620cfee6ef73874a83746f0dcd737fdb904d0ec96c517c62fb47122f37a7c8',
  Compact:'20d53e522a68e2807613759935159494231a850f220c699d9f791e2b7fcc8941'
}
export function collect(){
  assert.equal(sha(read('lock.json')),'141253916c8513392644870ed2214dd7f1eb75c53bbb084591758e89d2a31c41')
  for(const [path,hash] of Object.entries(lock.files))assert.equal(sha(read(path)),hash,path)
  const all=actors.flatMap(arm=>{
    const text=read(arm.toLowerCase()+'.jsonl')
    assert.equal(sha(text),hashLogs[arm])
    const rows=text.trim().split('\n').map(JSON.parse)
    assert(rows.every(r=>r.arm===arm))
    return rows
  }).sort((a,b)=>a.number-b.number)
  assert.equal(all.length,conditions.length)
  const ends=new Map()
  return all.map((r,i)=>{
    const {input,...packet}=conditions[i]
    const header={number:r.number,case:r.case,arm:r.arm,ids:r.ids,sha256:r.inputSha256}
    assert.deepEqual(header,{number:i+1,...packet})
    assert.deepEqual(header,lock.invocations[i])
    assert.equal(sha(r.output),r.outputSha256)
    const t0=time(r.registered), t1=time(r.opened), t2=time(r.returned)
    assert(t0>time(lock.created) && t0>=(ends.get(r.case)??0) && t0<=t1 && t1<=t2,'case order')
    ends.set(r.case,t2)
    const {rows,errors}=parse(r.output,r.ids)
    if(t2-t0>protocol.limits.secondsPerCall*1000){errors.push('timeout');rows.length=0}
    return {...r,rows,errors,inputBytes:Buffer.byteLength(input),outputBytes:Buffer.byteLength(r.output),
      openMs:t2-t1,registeredMs:t2-t0}
  })
}
function measure(rs){
  const reviews=rs.flatMap(r=>r.rows)
  return {calls:rs.length,items:sum(rs,r=>r.ids.length),acceptedRows:reviews.length,
    errors:rs.flatMap(r=>r.errors),wrongRelations:reviews.filter(r=>key.get(r.id).relation!==r.relation).map(r=>r.id),
    inputBytes:sum(rs,r=>r.inputBytes),outputBytes:sum(rs,r=>r.outputBytes),
    openMs:sum(rs,r=>r.openMs),registeredMs:sum(rs,r=>r.registeredMs)}
}

// Read the Compact tag and the shared case graph. This is an evaluation adapter,
// not an explicit target pointer emitted by Compact.
function decoded(row){
  if(row.action==='advance')return 'child'
  if(row.action==='hold')return 'unresolved'
  return {peer:'origin',check:'evidence',repeat:'same',pivot:'separate-objective',
    effect:'opposite',cause:'opposite'}[row.reason]??'other'
}
function target(c,p,destination){
  if(destination==='origin')return c.origin
  if(destination==='child')return p.candidate
  if(destination==='separate-objective')return p.id
  return p.parent
}
export function trace(c,log,policy){
  const steps=links(c).map(p=>{
    const event=log.find(x=>x.id===p.id)
    if(!event)return {id:p.id,reason:'parent never advanced',action:'unreached'}
    const parent=event.path.at(-1),parentId=parent===c.root?'root':links(c).find(x=>x.candidate===parent)?.id
    const explicit=Object.hasOwn(event,'destination') && Object.hasOwn(event,'target')
    const reconstruct=policy==='Compact' && !explicit
    const destination=reconstruct?decoded(event):event.destination
    const where=reconstruct?target(c,p,destination):event.target
    return {id:p.id,parentId,candidate:event.candidate,before:parent,after:event.state,depth:event.depth,action:event.action,
      relation:event.relation,basis:event.basis,reason:event.reason,destination,target:where,
      pointer:explicit?'explicit':reconstruct?'derived':'missing'}
  })
  // Terminal interpretations belong to this study, not to either policy.
  const advances=steps.filter(s=>s.action==='advance')
  const last=advances.at(-1)?.id??'root'
  const leafEvents=log.filter(r=>!r.id).map(({state,depth,reason})=>({state,depth,reason}))
  const expected=labels.stops[c.case]
  const missing=steps.some(s=>!s.relation || !s.basis || (s.action==='hold' && s.relation!=='unknown'))
  const has=(id,action,relation)=>steps.some(s=>s.id===id && s.action===action && s.relation===relation)
  let stop='incomplete'
  if(!missing){
    const end=advances.at(-1)
    if(end && last===expected[0] && leafEvents.some(r=>r.state===end.after && r.depth===end.depth &&
        r.reason==='no proposals supplied'))stop='resolved'
    else if(!end && c.case==='T5' && has('J2','attach','repeat') && has('F7','attach','pivot'))stop='direct'
    else if(!end && c.case==='T6' && has('U1','hold','unknown') && has('R6','attach','check'))stop='clarify'
  }
  return {case:c.case,mode:c.mode,steps,leafEvents,
    terminal:{last,stop,expected,match:expected[0]===last && expected[1]===stop}}
}
export async function route(c,rows,policy){
  const fn=policy==='Full'?full:explore
  const log=await fn(c.root,c.mode,links(c),{verify,budget:protocol.limits.perCaseWorkerCalls,
    review:batch=>batch.flatMap(x=>rows.filter(r=>r.id===x.id))})
  return trace(c,log,policy)
}
function score(paths){
  const steps=paths.flatMap(x=>x.steps)
  const missed=[],wrong=[],actionMismatch=[],placement=[],state=[],depth=[],reason=[]
  for(const c of cases)for(const p of links(c)){
    const a=steps.find(r=>r.id===p.id), k=key.get(p.id)
    if(a.action!==k.action)actionMismatch.push(p.id)
    if(k.action==='advance' && a.action!=='advance')missed.push(p.id)
    if(k.action!=='advance' && a.action==='advance')wrong.push(p.id)
    if(a.destination!==k.destination || a.target!==target(c,p,k.destination) || a.parentId!==k.parent)placement.push(p.id)
    if(a.before!==p.parent || a.after!==(k.action==='advance'?p.candidate:p.parent))state.push(p.id)
    const level=k.parent==='root'?0:1 // The frozen fixture has at most two links.
    if(a.depth!==level+Number(k.action==='advance'))depth.push(p.id)
    if(!a.basis || a.reason!==(['hold','advance'].includes(k.action)?a.basis:k.relation) || a.relation!==k.relation)reason.push(p.id)
  }
  return {actions:counts(steps.map(r=>r.action)),missed,wrong,actionMismatch,placement,state,depth,reason,
    terminalMismatch:paths.filter(x=>!x.terminal.match).map(x=>x.case),
    explicitPointers:steps.filter(s=>s.pointer==='explicit').length}
}
export async function compare(){
  const calls=collect(), sources={}, trials={}
  // Compare all review labels before either routing policy is called.
  for(const arm of actors){
    const rs=calls.filter(r=>r.arm===arm)
    sources[arm]={total:measure(rs),byCase:Object.fromEntries(cases.map(c=>[c.case,measure(rs.filter(r=>r.case===c.case))]))}
  }
  const reviewDifferences=[],basisTextDifferences=[]
  for(const [id] of key){
    const pair=actors.map(arm=>calls.filter(r=>r.arm===arm).flatMap(r=>r.rows).find(v=>v.id===id))
    if(pair[0]?.basis!==pair[1]?.basis)basisTextDifferences.push(id)
    if(!pair[0]||!pair[1]||pair[0].relation!==pair[1].relation)reviewDifferences.push(id)
  }
  for(const source of actors){
    const rows=calls.filter(r=>r.arm===source).flatMap(r=>r.rows)
    const both={}
    for(const policy of actors){
      const paths=await Promise.all(cases.map(c=>route(c,rows,policy)))
      both[policy]={score:score(paths),paths}
    }
    const changed=[]
    for(const k of key.keys()){
      const pair=actors.map(p=>both[p].paths.flatMap(r=>r.steps).find(v=>v.id===k))
      const fields=['parentId','before','after','depth','action','relation','reason','basis','destination','target']
        .filter(f=>pair[0][f]!==pair[1][f])
      if(fields.length)changed.push({id:k,fields})
    }
    trials[source]={changed,...both}
  }
  const elapsedMs=Math.max(...calls.map(r=>time(r.returned)))-Math.min(...calls.map(r=>time(r.registered)))
  return {elapsedMs,reviewDifferences,basisTextDifferences,sources,trials}
}

if(process.argv[1]===fileURLToPath(import.meta.url)) console.log(JSON.stringify(await compare(),null,2))
