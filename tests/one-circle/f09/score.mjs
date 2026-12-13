import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {summarize} from '../../../tools/progress.mjs'
import {cases,fixture} from '../h01-score.mjs'
import {run} from '../../../harness/one-circle/run.mjs'
import {checkScenarios} from '../../../harness/one-circle/scenarios.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const json=name=>JSON.parse(read(name))
const lines=name=>read(name).trim().split('\n').map(JSON.parse)
export function verify(file){
  const s=summarize(new URL(file+'.jsonl',import.meta.url))
  const rows=lines(file+'.out')
  assert.ok(rows.length && !s.skipped.length && !s.noResult.length && !s.notStarted.length,file)
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length)
  assert.deepEqual(rows.map(({id,status})=>({id,status})).sort(byId),s.finished.sort(byId))
  for(const r of rows)assert.equal(r.commit,s.commit)
  return rows
}
function byId(a,b){return a.id.localeCompare(b.id)}
const hash=obj=>createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0,12)
export function collect(split,files){
  const dev=split==='dev'
  const inputs=dev?cases:json('final.json')
  const arms={draft:dev?json('../h01-v2-evidence.json').trials.filter(t=>!t.audit).map(t=>({...t,key:t.id})):verify('sealed')}
  for(const f of files)arms[f]=verify(f)
  const unique=new Map(),map={}
  for(const [arm,answers] of Object.entries(arms)){
    assert.equal(answers.length,inputs.length)
    map[arm]=inputs.map(row=>{
      const {source}=fixture(row),request=run(fixture(row)).request
      const {step2,status}=answers.find(a=>a.key===row[0])
      if(!step2){assert.equal(status,'malformed');return null}
      const {scenarios,stopReason}=checkScenarios(request,step2)
      const content=scenarios.map(({scenario,condition})=>({scenario,condition}))
      const key=hash({source,content,stopReason})
      unique.set(key,{key,source,content,stopReason})
      return key
    })
  }
  const blind=[...unique.values()].sort((a,b)=>a.key.localeCompare(b.key))
  return {blind,map}
}
export function score({blind,map},grades,votes=[]){
  const totals={}
  for(const [arm,keys] of Object.entries(map)){
    const t=totals[arm]={valid:0,fidelity:0,relevant:0,rows:0,useful:0,gratuitous:0,invented:0,narrowed:0,stops:0,yes:0,disagree:0}
    for(const key of keys){
      if(!key)continue
      const [f,r,n,u,g,i,d,s]=grades[key]
      const item=blind.find(x=>x.key===key)
      assert.ok([f,r,g,i,d,s].every(x=>x===0||x===1))
      assert.ok(Number.isInteger(n)&&Number.isInteger(u)&&u>=0&&u<=n&&n<=item.content.length)
      const vote=votes.find(v=>v.key===key)
      const yes=vote?.status==='valid'&&/^yes\b/i.test(vote.raw)
      const values=[1,f,r,n,u,g,i,d,s,+yes,+(vote?.status==='valid'&&yes!==!!f)]
      Object.keys(t).forEach((field,j)=>t[field]+=values[j])
    }
  }
  return totals
}
export function passes(t,a,b){
  return [a,b].every(x=>t.fidelity>x.fidelity && 10*t.useful>=9*x.useful &&
    t.relevant>=x.relevant && t.rows>=x.rows && t.stops<=x.stops && t.narrowed<=x.narrowed)
}
if(process.argv[1]===import.meta.filename){
  const [mode,split,...files]=process.argv.slice(2)
  const data=collect(split,files)
  if(mode==='blind')writeFileSync(new URL(split+'.blind.json',import.meta.url),JSON.stringify(data.blind,null,2)+'\n',{flag:'wx'})
  else{
    const votes=mode==='report'?verify(split+'-judge'):[]
    if(mode==='report'){
      assert.deepEqual(json(split+'.blind.json'),data.blind)
      assert.deepEqual(votes.map(x=>x.key).sort(),data.blind.map(x=>x.key).sort())
    }
    const totals=score(data,json(split+'.grades.json'),votes)
    console.log(JSON.stringify({map:data.map,totals,pass:passes(totals[files.at(-1)],totals.draft,totals[files[0]])},null,2))
  }
}
