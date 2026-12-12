// Local collection helper. The coordinator issues one opaque handle per fresh session.
// Keep generated JSONL outside the repository until all runs are closed.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {runs,packet,start,step,feedback,sha,read} from './engine.mjs'
export const handle=i=>sha('stage47-session-'+i).slice(0,7)
export function loadRun(folder,i){
  const f=join(folder,handle(i)+'.jsonl')
  return existsSync(f)?readFileSync(f,'utf8').trimEnd().split('\n').map(JSON.parse):[]
}
export async function session(folder,key,args){
  const i=runs.findIndex((r,i)=>handle(i)===key)
  if(i<0)throw Error('unregistered')
  const spec=runs[i],file=join(folder,key+'.jsonl')
  const rows=loadRun(folder,i)
  const record=(obj,flag='a')=>writeFileSync(file,JSON.stringify({at:new Date().toISOString(),...obj})+'\n',{flag,flush:true})
  if(!rows.length && args.length===1 && args[0]==='start'){
    const lock=JSON.parse(read('lock.json'))
    for(const [path,hash] of Object.entries(lock.files))if(sha(read(path))!==hash)throw Error('changed file')
    if(sha(packet(spec))!==lock.inputs[spec.run])throw Error('changed input')
    const initial=start(spec.t)
    record({run:spec.run,packet:lock.inputs[spec.run],next:initial},'wx')
    return packet(spec)+'\n'+JSON.stringify(initial)
  }
  const state=rows.at(-1)?.next
  if(!state || state.status!=='continue')throw Error('closed or missing')
  record({args})
  const outcome=await step(spec,state,args)
  record(outcome)
  return JSON.stringify(feedback(outcome))
}
