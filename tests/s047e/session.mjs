import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {packet,p,read,json,sha,runs} from './engine.mjs'
export const key=i=>sha('scope-phase-47e/'+i).slice(0,6)
export function collect(dir,i){
  const file=join(dir,key(i)+'.jsonl')
  return existsSync(file)?readFileSync(file,'utf8').trim().split('\n').map(JSON.parse):[]
}
export function session(dir,handle,op,input){
  const index=runs.findIndex((r,i)=>key(i)===handle)
  if(index<0)throw Error('unregistered')
  const file=join(dir,handle+'.jsonl')
  const history=collect(dir,index)
  if(op!==['open','note','report'][history.length]||!op)throw Error('invalid order')
  const spec=runs[index]
  const put=fields=>writeFileSync(file,JSON.stringify({at:new Date().toISOString(),...fields})+'\n',
    {flag:op==='open'?'wx':'a',flush:true})
  if(op==='open'){
    const lock=json('lock.json')
    for(const [f,h] of Object.entries(lock.files))if(sha(read(f))!==h)throw Error('changed file')
    const text=packet(spec)
    if(lock.inputs[spec.id]!==sha(text))throw Error('changed packet')
    put({id:spec.id,input:sha(text)})
    return text
  }
  const text=input.trim()
  put({op,text,sha:sha(text)})
  return op==='note'?p.follow:'Recorded'
}
