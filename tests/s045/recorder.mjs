// Single-writer experiment recorder. No provider API or implicit model calls.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,appendFileSync,existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const here=dirname(fileURLToPath(import.meta.url))
export const folder=join(here,'pilot')
const read=p=>JSON.parse(readFileSync(p,'utf8'))
export const design=read(join(folder,'design.json'))
const requests=read(join(here,'../s02/requests.json'))
export const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex')
const size=x=>Buffer.byteLength(x)
const info=text=>({text,bytes:size(text),sha256:hash(text)})
const common='One public record only. No tools or follow-up. English, one plain line, at most 110 words. Separate fields with | and do not use | inside a field. No commentary.'
const form='Format: END | result | key=value | basis | reason or next question'
const rootRule='Use SPLIT and summarize the two supplied hypotheses without choosing a winner. Name one relevant data field. End with why both need checking.'
const controlRule='Answer the request directly or ask for the essential missing detail. Use DIRECT or CLARIFY. Name one relevant data field and explain the stop.'
const linkRule='Give ONE new dependent link. Mark predictions or assumptions. Use MORE for a next question, RESOLVED if answered, BLOCKED with result NONE and data NONE for a missing fact, or LIMIT at six. Explain the stop or specify one next question. Never fill levels by repetition. For unfinished work at six, start the reason with Next: .'
function prompt(c,item){
  const parts=[common,form,'Request: '+(c.context??requests[c.key])]
  if(!item.level){
    parts.push(c.branches.length?rootRule+' Branches: '+c.branches.join(' / '):controlRule)
  }else{
    parts.push(c.direction==='F'?'Forward. Give the consequence for a prefilled form. Keep other facts fixed.':'Reverse. Give a possible cause of the parent observation and a discriminating check. Do not invent incident evidence.')
    parts.push('Path: '+item.state.path.join(' > '),'Data: '+Object.entries(item.state.data).map(([k,v])=>k+'='+v).join(', '),'Level '+item.level+': '+item.task,linkRule)
  }
  return parts.join('\n')
}

// Overflow is a reference for the next analysis stage, never an active seventh item.
export function partition(items,origin,state,level=0,kind='alternative'){
  const limit=level>=6?0:6
  return {active:items.slice(0,limit),later:items.slice(limit).map(item=>({
    origin,from:hash(state),stage:design.stage+1,level:0,kind,item
  }))}
}
function start(c){
  assert(c && c.elements.length>0 && c.elements.length<=6 && new Set(c.elements).size===c.elements.length,'scope')
  assert(c.branches.length<=6 && new Set(c.branches).size===c.branches.length,'width')
  const state={path:[c.context??requests[c.key]],data:{...(c.initial??{})}}
  return {id:c.id,parent:null,level:0,task:c.context??requests[c.key],state}
}
function register(c,item,n){
  return {attempt:c.id+'@'+n,case:c.id,stage:1,branch:item.id.split('.').slice(0,2).join('.'),
    node:item.id,parent:item.parent,direction:item.level?c.direction:'root',target:item.level,
    prior:null,task:item.task,before:item.state,from:hash(item.state),input:info(prompt(c,item))}
}
function interpret(req,c,line){
  assert(line.length && !/[\r\n]/.test(line) && line.split(/\s+/).length<=design.maxWords,'response length')
  const parts=line.split('|').map(x=>x.trim())
  assert(parts.length===5 && parts.every(Boolean),'five fields')
  const [end,result,data,basis,reason]=parts
  if(!req.target) assert(c.branches.length?end==='SPLIT':['DIRECT','CLARIFY'].includes(end),'root action')
  else assert(['MORE','RESOLVED','BLOCKED','LIMIT'].includes(end),'transition')
  assert(end!=='LIMIT'||req.target===6,'premature limit')
  if(end==='BLOCKED'){
    assert(result==='NONE' && data==='NONE','null fields')
    return {end,result:null,basis,reason,changes:[]}
  }
  assert(result!=='NONE' && data.includes('='),'result and data')
  const [name,...rest]=data.split('=')
  const key=name.trim(),value=rest.join('=').trim()
  assert(key && value && !['__proto__','constructor','prototype'].includes(key),'data key')
  const old=Object.hasOwn(req.before.data,key)?req.before.data[key]:null
  return {end,result,basis,reason,changes:[{key,old,value}]}
}
function finish(req,c,line,error){
  let record
  if(!error){
    try {record=interpret(req,c,line)}
    catch(e){error=!line?'Empty reply':'Invalid output. '+e.message}
  }
  if(error)record={end:'FAILED',result:null,basis:'Runner observation',reason:error,changes:[]}
  const {result,end,reason,changes}=record
  const state=structuredClone(req.before)
  if(result){
    state.path.push(result)
    for(const {key,value} of changes)state.data[key]=value
  }
  const depth=req.target-(result===null && req.target>0?1:0)
  const tasks=end==='SPLIT'?c.branches:end==='MORE'||(end==='LIMIT' && reason.startsWith('Next: '))?[reason]:[]
  const {active,later}=partition(tasks,req.node,state,depth)
  const children=active.map((task,i)=>({id:req.node+'.'+(i+1),task}))
  return {attempt:req.attempt,output:info(line),error:error||null,...record,depth,
    after:state,to:hash(state),children,later}
}

export const files={request:'dispatch.jsonl',outcome:'outcomes.jsonl',skip:'unsent.jsonl'}
export function events(dir=folder){
  const all=[]
  for(const [kind,file] of Object.entries(files)){
    const p=join(dir,file)
    if(!existsSync(p)) continue
    const lines=readFileSync(p,'utf8').trimEnd().split('\n')
    for(const row of lines){
      const event=JSON.parse(row)
      assert(event.kind===kind,'wrong register')
      all.push(event)
    }
  }
  return all.sort((a,b)=>a.seq-b.seq)
}
// Re-derive the admissible queue, parent states, packet bytes and all outcomes.
// No model call occurs during replay.
export function replay(rows,complete=true,cases=design.cases){
  const runs=new Map(cases.map(c=>[c.id,{c,queue:[start(c)],requests:[],finished:[],skips:[],declared:0}]))
  assert.equal(runs.size,cases.length)
  const pending=new Map()
  let last=0, roots=0
  for(const [i,row] of rows.entries()){
    const {kind,seq,at,run,experiment,...body}=row
    assert.equal(seq,i+1,'sequence')
    assert.equal(run,design.run)
    assert.equal(experiment,design.experiment)
    assert(new Date(at).toISOString()===at && Date.parse(at)>=last,'time')
    last=Date.parse(at)
    if(kind==='outcome'){
      const entry=pending.get(body.attempt)
      assert(entry,'orphan or duplicate outcome')
      const {req,r,time}=entry
      assert(typeof body.output.text==='string')
      if(body.error)assert(typeof body.error==='string' && body.error.trim())
      const expired=last-time>1000*design.timeoutSeconds
      const fault=expired?'Time limit exceeded':body.error?.startsWith('Transport: ')?body.error:null
      const expected=finish(req,r.c,body.output.text,fault)
      assert.deepEqual(body,expected,'outcome, hash, state or children')
      r.finished.push(body)
      pending.delete(body.attempt)
      for(const child of body.children)r.queue.push({...child,parent:req.node,level:body.depth+1,state:body.after})
      r.declared+=body.children.length
    }else{
      const r=runs.get(body.case)
      assert(r,'case')
      const item=r.queue.shift()
      assert(item && item.level<=6,'no pending node or depth overflow')
      if(kind==='request'){
        if(!item.level) assert.equal(r.c.id,cases[roots++].id,'root order')
        assert(r.requests.length<r.c.cap,'budget')
        assert(![...pending.values()].some(p=>p.r===r),'one outstanding request per case')
        const req=register(r.c,item,r.requests.length+1)
        assert.deepEqual(body,req,'parent, depth, sequence, task or input')
        pending.set(req.attempt,{req,r,time:last})
        r.requests.push(req)
      }else{
        assert.equal(kind,'skip')
        assert(item.level>0 && body.node===item.id && r.requests.length===r.c.cap && body.reason==='Case budget exhausted','unsent reason')
        r.skips.push(body)
      }
    }
  }
  if(complete){
    assert(!pending.size,'dispatch without outcome')
    for(const r of runs.values()){
      assert(r.requests.length>0 && !r.queue.length,'missing root or undisposed child')
      assert.equal(r.requests.length-1+r.skips.length,r.declared)
      assert.equal(r.requests.length,r.finished.length)
    }
  }
  return {runs,pending}
}
export function writer(dir=folder,cases=design.cases,clock=()=>new Date().toISOString()){
  function add(kind,build){
    const rows=events(dir)
    const state=replay(rows,false,cases)
    const at=clock()
    const row={experiment:design.experiment,run:design.run,seq:rows.length+1,at,kind,...build(state,at)}
    replay([...rows,row],false,cases)
    appendFileSync(join(dir,files[kind]),JSON.stringify(row)+'\n',{flush:true})
    return row
  }
  return {
    dispatch(id){
      return add('request',({runs})=>{
        const r=runs.get(id)
        assert(r?.queue.length,'empty queue')
        return register(r.c,r.queue[0],r.requests.length+1)
      })
    },
    record(id,line,error=null){
      return add('outcome',({pending},at)=>{
        const e=pending.get(id)
        assert(e,'unknown attempt')
        const expired=Date.parse(at)-e.time>1000*design.timeoutSeconds
        return finish(e.req,e.r.c,line,expired?'Time limit exceeded':error)
      })
    },
    skip(id){
      return add('skip',({runs})=>({case:id,node:runs.get(id).queue[0].id,reason:'Case budget exhausted'}))
    }
  }
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [action,id]=process.argv.slice(2)
  const w=writer()
  if(action==='next')console.log(w.dispatch(id).input.text)
  else if(action==='record')console.log(w.record(id,readFileSync(0,'utf8').trim()).end)
  else if(action==='skip')console.log(w.skip(id))
  else if(action==='status'||action==='check'){
    const {runs,pending}=replay(events(),action==='check')
    for(const [name,r] of runs)console.log(name,r.requests.length,r.finished.length,r.declared,r.queue.map(x=>x.id))
    console.log('Pending',Array.from(pending.keys()))
  }else throw Error('Use next CASE, record ATTEMPT, skip CASE, status or check')
}
