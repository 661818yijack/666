import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {config,days,repos,months,arms,loadData,stats,history,bundle,expand,rank,blend,ratio,sum,bytes} from './flow.mjs'

const named=(keys,f)=>Object.fromEntries(keys.map((k,i)=>[k,f(k,i)]))
export function forecast(data,index){
  const histories=data.map(values=>history(values,index))
  const records=named(arms,k=>bundle(histories,index,k))
  const decoded=named(arms,k=>records[k].scenarios.map(s=>expand(records[k],s)))
  const pooled=histories.map(({current:c,prior:h})=>days.map((_,i)=>{
    const both=j=>c.remaining[j]+h.remaining[j]
    return {fromOpening:ratio(both(i),c.opened+h.opened),weight:ratio(both(i),i?both(i-1):c.opened+h.opened)}
  }))
  const priorities=named(arms,k=>decoded[k].map((nodes,j)=>k==='C'?records.C.scenarios[j].meanDays:nodes.at(-1).fromOpening))
  priorities.B_days=histories.map(h=>blend(h.current.meanDays,h.prior.meanDays))
  return {histories,records,decoded:{...decoded,pooled},priorities}
}
// Each cell summarizes individual Bernoulli observations without scoring a mean as one case.
export function loss(cells,conditional=false){
  const total=sum(cells.map(x=>conditional?x.risk:x.n))
  const vals=cells.map(x=>({...x,eligible:conditional?x.risk:x.n,
    prob:named([...arms,'pooled'],k=>x.pred[k][conditional?'weight':'fromOpening'])}))
  const comparable=vals.filter(x=>Object.values(x.prob).every(p=>p!==null))
  const n=sum(comparable.map(x=>x.eligible))
  const measure=k=>{
    const sse=sum(comparable.map(x=>{
      const p=x.prob[k]
      return x.hits*(1-p)**2+(x.eligible-x.hits)*p**2
    }))
    return ratio(sse,n)
  }
  return {total,n,missing:named([...arms,'pooled'],k=>sum(vals.filter(x=>x.prob[k]===null).map(x=>x.eligible))),
    ...named([...arms,'pooled'],measure)}
}
function calibration(cells,arm){
  return Array.from({length:10},(_,i)=>{
    const rows=cells.filter(x=>Math.min(9,Math.floor(x.pred[arm].fromOpening*10+1e-10))===i)
    const n=sum(rows.map(x=>x.n))
    return {lo:i/10,n,forecast:ratio(sum(rows.map(x=>x.n*x.pred[arm].fromOpening)),n),
      observed:ratio(sum(rows.map(x=>x.hits)),n)}
  })
}
const methods=[...arms,'B_days','oracle']
function selection(rows,budget=2,omit=-1){
  const indexes=repos.map((_,j)=>j).filter(j=>j!==omit)
  const byMonth=rows.map(({month,priorities,realized})=>{
    const scores={...priorities,oracle:realized}
    const total=sum(indexes.map(j=>realized[j]))
    const picks=named(methods,k=>rank(indexes.map(j=>scores[k][j]),budget).map(i=>indexes[i]))
    const captured=named(methods,k=>sum(picks[k].map(j=>realized[j])))
    return {month,realized,total,picks,captured}
  })
  const total=sum(byMonth.map(x=>x.total))
  return {total,capture:named(methods,k=>sum(byMonth.map(x=>x.captured[k]))/total),byMonth}
}
const summary=({capture})=>capture
const wl=xs=>({wins:xs.filter(x=>x>1e-12).length,ties:xs.filter(x=>Math.abs(x)<=1e-12).length,losses:xs.filter(x=>x< -1e-12).length})
export function evaluate(data=loadData()){
  const cells=[],rows=[],cards=[],weights=[]
  const sizes=named(arms,()=>0)
  for(const [index,month] of months.entries()){
    const {histories,records,decoded,priorities}=forecast(data,index)
    // No outcomes enter selection keys or record creation.
    const observed=data.map(db=>stats(db[month]))
    for(const arm of arms)sizes[arm]+=bytes(records[arm])
    const realized=observed.map(x=>x.meanDays)
    rows.push({month,priorities,realized})
    const order=named(arms,k=>rank(priorities[k],repos.length))
    for(const [j,h] of histories.entries()){
      const base=observed[j],{current:c,prior:b}=h
      cards.push({repo:j,month:index,recent:h.recent,earliest:h.earliest,n:c.opened,priorN:b.opened,
        A:c.remaining,older:b.remaining,actual:base.remaining,Cdays:priorities.C[j],
        ...Object.fromEntries(arms.map(k=>['rank'+k,order[k].indexOf(j)+1]))})
      for(const [i,day] of days.entries()){
        const pred=named([...arms,'pooled'],k=>decoded[k][j][i])
        assert(Math.abs(pred.A.fromOpening-pred.C.fromOpening)<1e-12)
        assert(Math.abs(pred.A.fromOpening-c.curve[i])<1e-12)
        assert(Math.abs(pred.B.fromOpening-blend(c.curve[i],b.curve[i]))<1e-12)
        cells.push({month,j,day,pred,n:base.opened,risk:i?base.remaining[i-1]:base.opened,hits:base.remaining[i]})
        weights.push({month,j,day,steps:arms.map(k=>pred[k].weight)})
      }
    }
  }

  const blockers=xs=>({opening:loss(xs),conditional:loss(xs,true)})
  const monthly=named(months,m=>blockers(cells.filter(x=>x.month===m)))
  const {capture,byMonth}=selection(rows)
  const omit=named(repos,(_,j)=>({opening:loss(cells.filter(x=>x.j!==j)),
    capture:summary(selection(rows,2,j))}))
  const accuracy=wl(months.map(m=>monthly[m].opening.A-monthly[m].opening.B))
  const targeting=wl(byMonth.map(x=>x.captured.C-x.captured.A))
  const overall=blockers(cells)
  const results={overall,sizes,accuracy,targeting,capture,monthly,byMonth,omit,
    consistentB:overall.opening.B<overall.opening.A && accuracy.wins>=8 &&
      Object.values(omit).every(x=>x.opening.B<=x.opening.A+1e-12),
    consistentC:capture.C>capture.A && targeting.wins>=8 &&
      Object.values(omit).every(x=>x.capture.C>=x.capture.A-1e-12),
    budgets:named([1,2,3],n=>summary(selection(rows,n))),
    horizon:named(days,d=>blockers(cells.filter(x=>x.day===d))),
    project:named(repos,(_,j)=>blockers(cells.filter(x=>x.j===j))),
    calibration:named(arms,k=>calibration(cells,k))}
  return {results,view:{repos,months,days,rows:cards},weights}
}
export function logs(data,index){
  const current=forecast(data,index),before=index?forecast(data,index-1):null
  return arms.flatMap(k=>repos.flatMap((repo,j)=>days.map((day,i)=>{
    const now=current.decoded[k][j][i],last=before?.decoded[k][j][i]
    const h=current.histories[j]
    return {repo,variant:k,month:months[index],node:repo+'/'+(i+1),parent:i?repo+'/'+i:repo,level:i+1,
      direction:'forward',asOf:months[index],days:[i?days[i-1]:0,day],
      previous:last??null,next:now,
      basis:k==='B'?[h.earliest,h.recent]:[h.recent],
      latest:[h.current.remaining[i],i?h.current.remaining[i-1]:h.current.opened],
      older:k==='B'?[h.prior.remaining[i],i?h.prior.remaining[i-1]:h.prior.opened]:null,
      entered:h.recent,expired:last?(k==='B'?before.histories[j].earliest:before.histories[j].recent):null,
      update:!last?'Initial sample':now.weight===null?'No supporting parent':
        last.weight===now.weight?'New sample, same step weight':'New historical sample'}
  })))
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='results',date='2025-12']=process.argv.slice(2)
  if(!['results','view','records','log'].includes(mode)||!months.includes(date))throw Error('Expected results, view, records or log and an optional YYYY-MM in 2025')
  const data=loadData(),index=months.indexOf(date)
  const value=mode==='records'?forecast(data,index).records:mode==='log'?logs(data,index):evaluate(data)[mode]
  console.log(JSON.stringify(value,null,2))
}
