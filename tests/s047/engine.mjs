// One live candidate at a time. Reuse Compact as a one-edge routing policy.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {explore} from '../research/explore.mjs'
export const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
export const sha=x=>createHash('sha256').update(x).digest('hex')
export const tasks=JSON.parse(read('tasks.json')), protocol=JSON.parse(read('protocol.json'))
export const runs=tasks.flatMap((t,i)=>[...protocol.order[i]].map(arm=>({run:t.id+arm,t,arm})))
export const root='0000/1111/2222/3333/4444/5555'
export const valid=s=>typeof s==='string' && /^[0-5]{4}(\/[0-5]{4}){5}$/.test(s)
const letters='abcd'
export const words=n=>n===0?['']:words(n-1).flatMap(p=>[...letters].map(e=>p+e))
export const active=t=>[...words(1),...words(2),...words(3),...[4,5,6].map(n=>t.probe.slice(0,n))]
export function apply(table,word){
  let state=0,path=''
  for(const e of word){
    const digit=table[state*5+letters.indexOf(e)]
    path+=digit
    state=Number(digit)
  }
  return path
}
export function check(t,table){
  const correct=t.gold.join('/'), pass=[]
  let fail
  for(const word of active(t)){
    const expected=apply(correct,word),actual=apply(table,word)
    if(expected===actual)pass.push(word)
    else if(!fail)fail={word,expected,actual}
  }
  return {pass,fail:fail??null}
}
export const draft=t=>t.partial.map((r,s)=>r.replaceAll('?',String(s))).join('/')
export function packet({t,arm}){
  return [protocol.instruction,t.title,t.brief,
    ...('AB'.includes(arm)?['Related machine '+t.analog.join('/')]:[]),
    ...('PB'.includes(arm)?['Incomplete target '+t.partial.join('/')]:[])].join('\n')
}
export function start(t){
  const {pass,fail}=check(t,root)
  return {table:root,depth:0,used:0,passed:pass.length,fail,status:fail?'continue':'active pass'}
}
export async function step({t,arm},state,args){
  if(state.status!=='continue')throw Error('closed run')
  const [table,relation,predicted,use,basis]=args
  if(table==='stop' && args.length===2 && relation.trim()){
    return {action:'stop',reason:relation,next:{...state,status:'solver stop'}}
  }
  const used=state.used+1
  if(args.length!==5 || !valid(table) || !['effect','check','unknown'].includes(relation) ||
     !/^[0-5]$/.test(predicted) || !basis.trim() || !({D:['n'],A:['n','a'],P:['n','p'],B:['n','a','p','b']}[arm].includes(use))){
    return {action:'hold',reason:'invalid submission',next:{...state,used,status:'invalid submission'}}
  }
  const parent=state.table, word=state.fail.word, id='r'+used
  let evidence,why
  const events=await explore(parent,'F',[{id,mode:'F',parent,candidate:table}],{
    budget:1,review:()=>[{id,relation,basis}],
    verify:()=>{
      const prev=check(t,parent).pass, result=check(t,table)
      const gain=result.pass.filter(x=>!prev.includes(x))
      const loss=prev.filter(x=>!result.pass.includes(x))
      const repaired=result.pass.includes(word)
      const prediction=predicted===state.fail.expected.at(-1)
      evidence={word,prediction,repaired,gain,loss}
      why=!prediction?'wrong target digit':!repaired?'first failure remains':
        loss.length?'lost passing tests':!gain.length?'no new pass':'verified improvement'
      return why==='verified improvement'
    }
  })
  const event=events[0]
  const current=event.state, result=check(t,current)
  const depth=state.depth+event.depth
  const status=!result.fail?'active pass':used>=protocol.budget?'proposal limit':'continue'
  return {action:event.action,reason:why??event.reason,evidence:evidence??null,
    next:{table:current,used,depth,passed:result.pass.length,fail:result.fail,status}}
}
export function feedback(r){
  return {action:r.action,reason:r.reason,gained:r.evidence?.gain.length,lost:r.evidence?.loss.length,...r.next}
}
