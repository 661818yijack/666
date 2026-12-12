// W01, forward scenario weights for a sequence of six issue-age checkpoints.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
export const json=f=>JSON.parse(read(f))
export const sha=s=>createHash('sha256').update(s).digest('hex')
export const config=json('protocol.json')
export const {horizons:days,repos,historyLag,historyMonths,recentMass}=config
export const arms=['A','B','C']
export const month=n=>new Date(Date.UTC(config.scoreYear,n,1)).toISOString().slice(0,7)
export const months=Array.from({length:12},(_,i)=>month(i))
export const ages=rows=>rows.map(([,opened,closed])=>closed===null?Infinity:(Date.parse(closed)-Date.parse(opened))/86400000)
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const ratio=(a,b)=>b>0?a/b:null
export const blend=(a,b)=>a===null||b===null?null:recentMass*a+(1-recentMass)*b
export const bytes=x=>Buffer.byteLength(JSON.stringify(x),'utf8')

export function loadData(){
  const hashes=json('inputs.json')
  const expectedFiles=[...repos.map((r,i)=>'data/'+i+'.json'),'protocol.json']
  assert.deepEqual(Object.keys(hashes.files).sort(),expectedFiles.sort())
  for(const [path,digest] of Object.entries(hashes.files))assert.equal(sha(read(path)),digest,path)
  const files=repos.map((r,i)=>json('data/'+i+'.json'))
  const keys=Array.from({length:11+historyMonths+historyLag},(_,i)=>month(i+1-historyMonths-historyLag))
  assert.equal(keys.at(0),config.monthStart)
  assert.equal(keys.at(-1),config.monthEnd)
  for(const file of files)assert.deepEqual(Object.keys(file.months).sort(),keys)
  const n=Math.min(...files.flatMap(x=>Object.values(x.months).map(rows=>rows.length)))
  assert(n>0 && n<=config.topn)
  return files.map(({repo,months:samples},i)=>{
    assert.equal(repo,repos[i])
    const seen=new Set(), result={}
    for(let m=1-historyMonths-historyLag;m<12;m++){
      const key=month(m),rows=samples[key]
      assert(rows.length<=config.topn && rows.length>=n)
      let previous=-Infinity
      for(const [id,o,c] of rows){
        assert(Number.isSafeInteger(id)&&id>0&&!seen.has(id))
        seen.add(id)
        const date=Date.parse(o)
        assert(o.startsWith(key) && o.endsWith('Z') && date>=previous)
        assert(c===null || (c.endsWith('Z') && Date.parse(c)>=date))
        assert(date+days.at(-1)*86400000<=Date.parse(hashes.snapshotDay+'T00:00:00Z'))
        previous=date
      }
      result[key]=rows.slice(0,n)
    }
    return result
  })
}
export function stats(rows){
  const times=ages(rows)
  const remaining=days.map(d=>times.filter(t=>t>d).length)
  return {opened:times.length,remaining,curve:remaining.map(k=>ratio(k,times.length)),
    meanDays:ratio(sum(times.map(t=>Math.min(t,days.at(-1)))),times.length)}
}
export function history(samples,index){
  const end=index-historyLag, start=end-historyMonths+1
  const lookup=n=>{
    const rows=samples[month(n)]
    assert(rows.length>0)
    for(const [,o] of rows)assert(Date.parse(o)+days.at(-1)*86400000<Date.parse(month(index)+'-01T00:00:00Z'))
    return rows
  }
  return {earliest:month(start),recent:month(end),current:stats(lookup(end)),
    prior:stats(Array.from({length:historyMonths-1},(_,j)=>lookup(start+j)).flat())}
}
export function pair(stats,i){
  return [stats.remaining[i],i?stats.remaining[i-1]:stats.opened]
}
export const parent=(id,i)=>i===0?id:id+'/'+i
const point=(id,i)=>({id:id+'/'+(i+1),parent:parent(id,i),level:i+1,when:[i?days[i-1]:0,days[i]]})
export function bundle(histories,index,arm){
  assert(arms.includes(arm))
  const header={arm,asOf:month(index),previous:index?month(index-1):null,direction:'forward',
    event:'No recorded closure by age in days',source:'GitHub issues',
    latest:histories[0].recent,rankBy:arm==='C'?'meanDays':'survivalAt60'}
  if(arm==='B')Object.assign(header,{earliest:histories[0].earliest,recentMass})
  if(arm==='C')Object.assign(header,{when:days,why:'Survivors divided by prior survivors, starting with opened. Mean days capped at 60.',
    links:'Each count follows the previous checkpoint. The first follows opening.'})
  const scenarios=histories.map(({current,prior},j)=>{
    const id=repos[j]
    if(arm==='C')return {id,opened:current.opened,remaining:current.remaining,meanDays:current.meanDays}
    const curve=arm==='B'?current.curve.map((v,i)=>blend(v,prior.curve[i])):current.curve
    const links=days.map((d,i)=>{
      const [k,n]=pair(current,i)
      const link=point(id,i)
      if(arm==='A')return {...link,weight:ratio(k,n),why:n?k+' of '+n+' eligible issues':'No eligible issues'}
      const atParent=i?curve[i-1]:1
      const weight=ratio(curve[i],atParent)
      return {...link,weight,fromOpening:curve[i],latest:[k,n],older:pair(prior,i),
        why:weight===null?'No supported parent':'Blend cumulative frequencies before conditioning'}
    })
    return {id,links}
  })
  return {...header,scenarios}
}
// Decode only the stored forecast. No outcome or hidden history is available here.
export function expand(record,scenario){
  let mass=1
  return days.map((day,i)=>{
    const raw=record.arm==='C'?null:scenario.links[i]
    const [k,n]=raw?[null,null]:pair(scenario,i)
    const weight=raw?raw.weight:ratio(k,n)
    const previous=mass
    mass=previous===0?0:weight===null||previous===null?null:previous*weight
    if(record.arm==='B')assert(Math.abs(mass-raw.fromOpening)<1e-12)
    return {day,weight,fromOpening:mass,closesInInterval:mass===null?null:previous-mass,
      why:raw?raw.why:n?k+' of '+n+' eligible issues':'No eligible issues'}
  })
}
export const rank=(scores,budget=2)=>scores.map((s,i)=>[i,Number(s.toFixed(12))])
  .sort(([a,x],[b,y])=>y-x||a-b).slice(0,budget).map(([i])=>i)
