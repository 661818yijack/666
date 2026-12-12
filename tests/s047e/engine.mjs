import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
export const sha=s=>createHash('sha256').update(s).digest('hex')
export const json=f=>JSON.parse(read(f))
export const briefs=json('briefs.json'), p=json('protocol.json')
export const runs=[1,2].flatMap(rep=>briefs.flatMap((b,i)=>
  [...((i+rep)%2?'DE':'ED')].map(arm=>({id:b.id+rep+arm,b,arm,rep}))))
export function packet({b,arm,rep}){
  const order=a=>rep===1?a:[...a].reverse()
  return [p.common,p[arm],b.title,b.goal,b.facts,b.flag??'All settings are known.',
    ...order(Object.entries(b.triggers)).map(([id,text])=>id+' '+text),
    ...order(b.rules),p.note].join('\n')
}
export function parse(b,note,body){
  const errors=[],paths=[],lines={}
  const words=s=>s.trim().split(/\s+/).length
  if(!note.trim()||words(note)>p.limits.words)errors.push('scope length')
  const raw=body.trim().split('\n')
  if(raw.length!==6)errors.push('row count')
  for(const line of raw){
    const m=/^([A-F])\s+(\S+)\s+(.+)$/.exec(line.trim())
    if(!m){errors.push('row format');continue}
    const [,id,tokens,reason]=m
    if(lines[id]){errors.push('duplicate '+id);continue}
    lines[id]={tokens,reason}
    if(words(reason)>p.limits.words)errors.push('length '+id)
    if(tokens==='.')continue
    const list=tokens.split(',')
    if(list.length>6)errors.push('too many paths '+id)
    for(const key of list){
      if(!/^[a-z]{1,6}[*+-]$/.test(key) || (!b.flag&&!key.endsWith('*'))){
        errors.push('bad path '+id+key)
      }else paths.push(id+key)
    }
  }
  for(const id in b.triggers)if(!lines[id])errors.push('missing '+id)
  return {errors,paths,lines}
}
function atoms(b,paths,kind){
  const s=new Set()
  for(const raw of paths){
    const path=raw.slice(0,-1),flag=raw.at(-1)
    if(kind==='prefix'){
      for(let n=2;n<=path.length;n++)s.add(path.slice(0,n))
    }else{
      const x=kind==='outcome'?path[0]+path.at(-1):path
      for(const f of flag==='*'&&b.flag?['+','-']:[flag])s.add(x+f)
    }
  }
  return s
}
const diff=(a,b)=>[...a].filter(x=>!b.has(x)).sort()
export function score(b,paths,expected){
  const delta=kind=>{
    const a=atoms(b,paths,kind),e=atoms(b,expected,kind)
    return {found:a.size,required:e.size,missed:diff(e,a),extra:diff(a,e)}
  }
  const prefix=delta('prefix'),route=delta('route'),outcome=delta('outcome')
  const duplicates=paths.length-new Set(paths).size
  return {avoidable:prefix.extra.length+duplicates,duplicates,prefix,route,outcome}
}
