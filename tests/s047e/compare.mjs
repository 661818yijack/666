import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {runs,briefs,p,packet,score,parse,sha,read,json} from './engine.mjs'
const lock=json('lock.json'),key=json('key.json')
const sum=(list,f)=>list.reduce((s,x)=>s+f(x),0)
const count=text=>text.trim().split(/\s+/).length
const bytes=s=>Buffer.byteLength(s,'utf8')
export function replay(s,rows){
  assert.equal(rows.length,3)
  const [a,n,b]=rows
  assert.equal(a.id,s.id)
  assert.equal(a.input,sha(packet(s)))
  assert.equal(a.input,lock.inputs[s.id])
  const ts=[lock.created,a.at,n.at,b.at].map(x=>Date.parse(x))
  assert(ts.every((x,i)=>!i||x>=ts[i-1]))
  assert.equal(n.op,'note')
  assert.equal(b.op,'report')
  for(const x of [n,b])assert.equal(x.sha,sha(x.text))
  const {paths,errors}=parse(s.b,n.text,b.text)
  return {run:s.id,errors,paths,...score(s.b,paths,key.paths[s.b.id]),
    inputBytes:bytes(packet(s))+bytes(p.follow),outputBytes:bytes(n.text)+bytes(b.text),
    words:count(n.text)+count(b.text),noteMs:ts[2]-ts[1],totalMs:ts[3]-ts[1]}
}

function summarize(rs){
  return {reports:rs.length,valid:rs.filter(x=>!x.errors.length).length,
    clean:rs.filter(x=>!x.errors.length&&!x.avoidable&&!x.route.extra.length&&!x.route.missed.length).length,
    ...Object.fromEntries(['avoidable','duplicates','inputBytes','outputBytes','words','noteMs','totalMs']
      .map(k=>[k,sum(rs,r=>r[k])])),
    ...Object.fromEntries(['prefix','route','outcome'].map(k=>[k,{
      required:sum(rs,x=>x[k].required),missed:sum(rs,x=>x[k].missed.length),
      extra:sum(rs,x=>x[k].extra.length)}]))}
}
const added=(x,y)=>y.filter(v=>!x.includes(v))
export function compare(d,e){
  return {pair:d.run.slice(0,-1),avoidableD:d.avoidable,avoidableE:e.avoidable,
    ...Object.fromEntries(['route','outcome'].map(k=>[k,{
      newMisses:added(d[k].missed,e[k].missed),newFalse:added(d[k].extra,e[k].extra)}]))}
}

export function evaluate(){
  assert.equal(sha(read('lock.json')),'c81ffcc08b168b085aef82befdd257ab9715275fcb05b3ae13bb326ca2ce3b3a')
  for(const [file,digest] of Object.entries(lock.files))assert.equal(sha(read(file)),digest,file)
  const raw=read('trials.jsonl')
  assert.equal(sha(raw),'fd94dd20a5012269f9ce6e7e391ac3f1fdb8c46968c01b7356245295036a1563')
  const logs=raw.trimEnd().split('\n').map(JSON.parse)
  assert.equal(logs.length,runs.length)
  const results=runs.map((s,i)=>replay(s,logs[i]))
  const D=summarize(results.filter(r=>r.run.endsWith('D')))
  const E=summarize(results.filter(r=>r.run.endsWith('E')))
  const pairs=briefs.flatMap(b=>[1,2].map(n=>compare(...['D','E'].map(arm=>results.find(r=>r.run===b.id+n+arm)))))
  const improved=xs=>sum(xs,x=>x.avoidableE)<sum(xs,x=>x.avoidableD)
  const issues=pairs.filter(x=>[x.route,x.outcome].some(y=>y.newMisses.length||y.newFalse.length))
  const counts={betterTasks:briefs.filter(b=>improved(pairs.filter(x=>x.pair.startsWith(b.id)))).length,
    betterOrders:[1,2].filter(n=>improved(pairs.filter(x=>x.pair.endsWith(n)))).length,
    protectedLosses:issues.map(x=>x.pair)}
  const passesNumericRule=D.valid===12&&E.valid===12&&E.avoidable<D.avoidable&&
    counts.betterTasks>=4&&counts.betterOrders===2&&issues.length===0
  return {D,E,counts,passesNumericRule,pairs,results}
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(evaluate(),null,2))
