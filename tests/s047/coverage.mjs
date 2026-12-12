// Exploratory analysis after the paired trial. No solver feedback or edits.
// Derive the shortest probes with the candidate and active input words alone.
import {fileURLToPath} from 'node:url'
import {active,apply,read,tasks} from './engine.mjs'

const events='abcd'
export function propose(table,inputs){
  const seen=new Set()
  for(const word of inputs){
    const before='0'+apply(table,word)
    for(let i=0;i<word.length;i++)seen.add(before[i]+word[i])
  }
  const queue=[''],visited=new Set(['0']),probes=[]
  for(const prefix of queue){
    const from=apply(table,prefix).at(-1)??'0'
    for(const event of events){
      const word=prefix+event,cell=from+event
      if(!seen.has(cell))probes.push({cell,word})
      const to=apply(table,word).at(-1)
      if(!visited.has(to)){visited.add(to);queue.push(word)}
    }
  }
  return {reachable:visited.size,tested:seen.size,probes}
}
export function audit(results){
  return results.map(({run,id,table})=>{
    const t=tasks.find(t=>t.id===id)
    const {reachable,tested,probes}=propose(table,active(t))
    const ref=t.gold.join('/')
    const outcomes=probes.map(({cell,word})=>({cell,word,actual:apply(table,word),expected:apply(ref,word)}))
    const first=outcomes.findIndex(x=>x.actual!==x.expected)
    return {run,reachable,tested,firstFailure:first<0?null:first+1,outcomes}
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(audit(JSON.parse(read('results.json')).results),null,2))
}
