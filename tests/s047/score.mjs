import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {runs,tasks,protocol,read,sha,packet,start,step,apply,words,root,check,draft} from './engine.mjs'

const hidden=words(7)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const byTable=new Map()
function traceSet(t,table){
  const key=t.id+table
  if(!byTable.has(key)){
    const ref=t.gold.join('/')
    const good=new Set(hidden.filter(w=>apply(table,w)===apply(ref,w)))
    byTable.set(key,good)
  }
  return byTable.get(key)
}
const loss=(before,after)=>[...before].filter(word=>!after.has(word)).length
function assess(t,table){
  const good=traceSet(t,table)
  return {table,active:check(t,table).pass.length,hidden:good.size,lostHidden:loss(traceSet(t,root),good)}
}
const loc=i=>Math.floor(i/5)+'abcd'[i%5]
// A directed edge i -> j requires a cell last changed in i whose
// reversal alone breaks the matched prefix before j's last event.
export function dependencies(history,table,witness){
  const prefix=witness.slice(0,-1)
  const sources=[],touched=new Set()
  for(const prev of history.slice().reverse()){
    const cells=[]
    for(let i=0;i<table.length;i++){
      if(prev.before[i]===prev.after[i] || touched.has(i))continue
      touched.add(i)
      const altered=table.slice(0,i)+prev.before[i]+table.slice(i+1)
      if(apply(altered,prefix)!==apply(table,prefix))cells.push(loc(i))
    }
    if(cells.length)sources.push({attempt:prev.attempt,cells})
  }
  return {sources,chain:1+Math.max(0,...sources.map(d=>history.find(h=>h.attempt===d.attempt).chain))}
}
export function frozen(){
  const lock=JSON.parse(read('lock.json'))
  // Only the implementation pin changed. Reconstruct the pre-migration
  // manifest to verify every original input and all other frozen hashes.
  const manifest=read('lock.json')
  assert.equal(sha(manifest),'d9d92daed650197484a4caf9ffc50034876e75e318a68e3355229beb7e53f0a1')
  const original=manifest.replace(
    '    "independent.mjs": "4629f7554190579084255e1bab5db81a563ef1fcd9ab7c45255621440f8e6cdf",',
    '    "independent.py": "f3537a93dcb9984ae7c07f83878444961247f0bf15600793499d77127152de0f",')
  assert.equal(sha(original),'5b47cfdb9d4abffd4f9992b41a7bd4d57e6040d7feca8dceddcd70db49f00bea')
  for(const [p,d] of Object.entries(lock.files))assert.equal(sha(read(p)),d,p)
  for(const s of runs)assert.equal(sha(packet(s)),lock.inputs[s.run])
  return lock
}

export async function replay(s,rows,lock){
  const {t,run,arm}=s, first=rows[0]
  assert.equal(first.run,run)
  assert.equal(first.packet,lock.inputs[run])
  let state=start(t),at=Date.parse(lock.created)
  assert.deepEqual(first.next,state)
  assert(rows.length%2===1)
  for(const row of rows){
    assert(Date.parse(row.at)>=at)
    at=Date.parse(row.at)
  }
  const history=[],attempts=[]
  for(let i=1;i<rows.length;i+=2){
    const {args}=rows[i],{at,...saved}=rows[i+1]
    const result=await step(s,state,args)
    assert.deepEqual(saved,result)
    const {action,next}=result
    if(action!=='stop'){
      const row={attempt:next.used,witness:state.fail.word,before:state.table,after:next.table,
        source:args[3],action,active:next.passed,hidden:traceSet(t,next.table).size,
        lostFromParent:loss(traceSet(t,state.table),traceSet(t,next.table))}
      if(action==='advance'){
        Object.assign(row,dependencies(history,next.table,row.witness))
        history.push(row)
      }
      attempts.push(row)
    }
    state=next
  }
  assert.notEqual(state.status,'continue')
  const final=assess(t,state.table)
  return {id:t.id,run,arm,status:state.status,used:state.used,depth:state.depth,
    longestChain:Math.max(0,...history.map(x=>x.chain)),...final,attempts}
}

function summarize(paired){
  const wins=paired.filter(d=>d.delta>0).length, losses=paired.filter(d=>d.delta<0).length
  const solvedGains=paired.filter(d=>d.solved>0).length,solvedLosses=paired.filter(d=>d.solved<0).length
  const meanPoints=100*sum(paired.map(d=>d.delta))/(hidden.length*paired.length)
  return {wins,ties:paired.length-wins-losses,losses,solvedGains,solvedLosses,meanPoints,
    proposalDelta:sum(paired.map(d=>d.effort)),
    qualifies:solvedGains>0 && !solvedLosses && meanPoints>=5 && wins>losses}
}
function contrasts(items,pairs){
  const paired=tasks.flatMap(t=>pairs.map(([yes,no])=>{
    const [a,b]=[yes,no].map(arm=>items.find(x=>x.run===t.id+arm))
    const gain=loss(traceSet(t,a.table),traceSet(t,b.table)), lost=loss(traceSet(t,b.table),traceSet(t,a.table))
    assert.equal(gain-lost,a.hidden-b.hidden)
    return {id:t.id,pair:yes+'-'+no,gain,lost,delta:a.hidden-b.hidden,points:100*(a.hidden-b.hidden)/hidden.length,
      solved:Number(a.hidden===hidden.length)-Number(b.hidden===hidden.length),effort:a.used-b.used}
  }))
  return {all:summarize(paired),legacy:summarize(paired.filter(x=>['T2','T3','T6'].includes(x.id))),
    documented:summarize(paired.filter(x=>['T1','T4','T5'].includes(x.id))),paired}
}

export async function report(){
  const lock=frozen(),raw=read('trials.jsonl')
  assert.equal(sha(raw),'f7a5ead25c688700c88c6f87b75909203dfa8ab558b16bf6af250e6da1ae84b7')
  const logs=raw.trim().split('\n').map(JSON.parse)
  assert.equal(logs.length,runs.length)
  const results=await Promise.all(runs.map((s,i)=>replay(s,logs[i],lock)))
  const arms={}
  for(const arm in protocol.arms){
    const rows=results.filter(x=>x.arm===arm)
    const passed=sum(rows.map(r=>r.hidden)),possible=rows.length*hidden.length
    arms[arm]={activeSolved:rows.filter(x=>x.active===87).length,
      solved:rows.filter(x=>x.hidden===hidden.length).length,
      passed,possible,percent:100*passed/possible,proposals:sum(rows.map(x=>x.used)),
      accepted:sum(rows.map(x=>x.depth)),maxChain:Math.max(...rows.map(x=>x.longestChain)),
      lostHidden:sum(rows.map(x=>x.lostHidden))}
  }
  const inputs=tasks.map(t=>({id:t.id,base:assess(t,root),analog:assess(t,t.analog.join('/')),draft:assess(t,draft(t))}))
  return {arms,analogy:contrasts(results,['AD','BP']),partial:contrasts(results,['PD','BA']),inputs,results}
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(await report(),null,2))
