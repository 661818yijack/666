// Independent event-level W01 scorer. No imports from the forecast or flow code.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const days=[1,3,7,14,30,60], models=['A','B','C'], strategies=[...models,'B_days','oracle']
const month=k=>new Date(Date.UTC(2025,k,1)).toISOString().slice(0,7)
const named=(keys,fn)=>Object.fromEntries(keys.map((k,i)=>[k,fn(k,i)]))
const ratio=(x,y)=>x===null || !y ? null : x/y
const half=(x,y)=>x===null || y===null ? null : (x+y)/2

// Compensate for rounding when adding small terms to large totals.
function sum(xs) {
  let total=0, correction=0
  for(const x of xs) {
    const next=total+x
    correction+=Math.abs(total)>=Math.abs(x)?(total-next)+x:(x-next)+total
    total=next
  }
  return total+correction
}
function age([,opened,closed]) {
  if(closed===null) return Infinity
  const delta=Date.parse(closed)-Date.parse(opened)
  assert(delta>=0,'Invalid date or closure precedes creation')
  return delta/86400000
}
function estimates(times) {
  return [days.map(d=>ratio(times.filter(t=>t>d).length,times.length)),
    ratio(sum(times.map(t=>Math.min(t,60))),times.length)]
}
function metrics(rows) {
  const joint=rows.filter(r=>!r.p.includes(null))
  const error=(r,i)=>(r.y-r.p[i])**2
  const result={eligible:rows.length}
  for(const [i,k] of models.entries()) {
    const valid=rows.filter(r=>r.p[i]!==null)
    const sse=sum(valid.map(r=>error(r,i)))
    result[k]={brier:ratio(sse,valid.length),n:valid.length,missing:rows.length-valid.length,sse}
  }
  result.common={n:joint.length,...named(models,(_,i)=>ratio(sum(joint.map(r=>error(r,i))),joint.length))}
  return result
}
const round=x=>Number(x.toFixed(12))
const pick=scores=>scores.map((_,i)=>i).sort((i,j)=>round(scores[j])-round(scores[i]) || i-j).slice(0,2)
function capture(ranks) {
  const by_month={}, missing_months=[]
  for(const [name,scores] of Object.entries(ranks)) {
    if(strategies.some(k=>scores[k].includes(null))) {
      missing_months.push(name)
      continue
    }
    const realized_days=scores.oracle, total_days=sum(realized_days)
    const picks=named(strategies,k=>pick(scores[k]))
    const days=named(strategies,k=>sum(picks[k].map(i=>realized_days[i])))
    const best=Math.max(...models.map(k=>round(days[k])))
    const winners=models.filter(k=>round(days[k])===best)
    by_month[name]={realized_days,total_days,picks,days,winners,fraction:named(strategies,k=>ratio(days[k],total_days))}
  }
  const months=Object.values(by_month)
  const total_days=sum(months.map(m=>m.total_days))
  const days=named(strategies,k=>sum(months.map(m=>m.days[k])))
  return {total_days,days,missing_months,fraction:named(strategies,k=>ratio(days[k],total_days)),
    wins:named(models,k=>months.filter(m=>m.winners.includes(k)).length),
    sole_wins:named(models,k=>months.filter(m=>m.winners.length===1 && m.winners[0]===k).length),
    tie_months:months.filter(m=>m.winners.length>1).length,by_month}
}
export function run(inputs) {
  const repos=inputs.map(item=>item.repo), scores={opening:[],conditional:[]}, support={}
  const ranks=named(Array.from({length:12},(_,i)=>month(i)),()=>named(strategies,()=>[]))
  for(const [i,item] of inputs.entries()) {
    const data=named(Object.keys(item.months),name=>item.months[name].map(age))
    const cohort=k=>data[month(k)] ?? []
    support[item.repo]=named(Array.from({length:21},(_,j)=>month(j-9)),name=>data[name]?.length ?? 0)
    for(let k=0;k<12;k++) {
      const test=cohort(k), older=Array.from({length:5},(_,j)=>cohort(k-9+j)).flat()
      const [last,recentDays]=estimates(cohort(k-4)), [prior,priorDays]=estimates(older)
      const blend=last.map((x,j)=>half(x,prior[j]))
      const values=[last.at(-1),blend.at(-1),recentDays,half(recentDays,priorDays),estimates(test)[1]]
      strategies.forEach((name,j)=>ranks[month(k)][name].push(values[j]))
      let previous=[1,1,1]
      for(const [j,d] of days.entries()) {
        const p=[last[j],blend[j],last[j]], q=p.map((x,n)=>ratio(x,previous[n]))
        for(const t of test) {
          const y=Number(t>d)
          scores.opening.push({i,d,y,p})
          if(!j || t>days[j-1]) scores.conditional.push({i,d,y,p:q})
        }
        previous=p
      }
    }
  }
  const group=(filter=()=>true)=>named(Object.keys(scores),k=>metrics(scores[k].filter(filter)))
  return {repos,overall:group(),by_horizon:named(days,d=>group(r=>r.d===d)),
    by_repo:named(repos,(_,i)=>group(r=>r.i===i)),captures:capture(ranks),support}
}

export function selfTest() {
  const row=d=>[1,'2024-01-01T00:00:00Z',d===null?null:new Date(Date.UTC(2024,0,1)+d*86400000).toISOString()]
  assert.deepEqual([-9,-4,11].map(month),['2024-04','2024-09','2025-12'])
  assert.deepEqual(estimates([0,.5,1,3,60,61,null].map(row).map(age)),[[4/7,3/7,3/7,3/7,3/7,2/7],184.5/7])
  assert.deepEqual(pick([1e-15,0,2e-15,0,.02,.01]),[4,5])
  assert.deepEqual(pick([1e-15,0,2e-15,0,0,0]),[0,1])
  const months={'2024-04':[row(3)],'2024-05':Array(3).fill(row(null)),
    '2024-09':[row(0),row(2)],'2025-01':[row(0),row(1),row(null)]}
  const out=run(Array.from({length:6},(_,i)=>({repo:String(i),months})))
  const level=out.by_horizon[3].conditional
  assert.equal(out.by_horizon[1].conditional.eligible,18)
  assert.deepEqual([level.eligible,level.A.brier,level.B.brier],[6,1,.25])
  assert.equal(out.by_horizon[7].conditional.A.missing,6)
  assert.equal(out.overall.opening.A.n,108)
  assert.deepEqual(out.captures.wins,{A:1,B:1,C:1})
  assert.equal(out.captures.fraction.B_days,1/3)
  assert.equal(out.captures.missing_months.length,11)
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if(process.argv[2]==='--self-test') {
    selfTest()
    console.log('Synthetic checks passed.')
  } else {
    const inputs=Array.from({length:6},(_,i)=>JSON.parse(readFileSync(new URL('data/'+i+'.json',import.meta.url))))
    console.log(JSON.stringify(run(inputs),null,2))
  }
}
