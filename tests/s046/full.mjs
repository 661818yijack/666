// Stage 4.6 Full. One independent review per candidate, explicit destinations.
// Pure traversal with injected review and verification. No live model dependency.
const destinations = new Map([
  ['peer','origin'], ['check','evidence'], ['repeat','same'],
  ['pivot','separate-objective'], ['cause','opposite'], ['effect','opposite']
])
const valid = s => typeof s==='string' && s.trim() && !/^(END|NONE|NULL)$/i.test(s.trim())
export async function full(root, mode, links, {review, verify, budget=6}) {
  if (!['F','R'].includes(mode) || !Number.isSafeInteger(budget) || budget<0) throw Error('mode or budget')
  if (new Set(links.map(x=>x.id)).size!==links.length || links.some(x=>!valid(x.id))) throw Error('proposal ID')
  const log=[], expected=mode==='F'?'effect':'cause'
  const input=structuredClone(links)
  async function visit(paths,depth){
    const next=[]
    for(const path of paths){
      const parent=path.at(-1)
      const children=input.filter(x=>x.mode===mode && x.parent===parent)
      const added=new Set()
      if(!children.length)log.push({mode,path,depth,state:parent,reason:depth===6?'depth limit':'no proposals supplied'})
      for (const [n,link] of children.entries()){
        const {id,candidate}=link
        let relation,basis
        const record=(destination,reason)=>{
          const action=destination==='child'?'advance':destination==='unresolved'?'hold':'attach'
          const target=destination==='origin'?link.origin??null:
            destination==='child'?candidate:destination==='separate-objective'?id:parent
          log.push({id,mode,path,candidate,relation,basis,action,reason,destination,target,
             depth:depth+Number(action==='advance'),state:action==='advance'?candidate:parent})
        }
        if (depth===6 || n>=6){record('overflow','defer to linked stage');continue}
        if (budget===0){record('unresolved','budget exhausted');continue}
        let rows
        budget--
        try {rows=await review([structuredClone(link)])}
        catch {record('unresolved','review failed');continue}
        if(!Array.isArray(rows)||rows.length!==1||rows[0]?.id!==id||!valid(rows[0].basis)||!valid(candidate)){
          record('unresolved','invalid review');continue
        }
        relation=rows[0].relation
        basis=rows[0].basis
        if(relation!==expected){
          if(destinations.has(relation)) record(destinations.get(relation),relation)
          else record('unresolved',relation==='unknown'?basis:'invalid relation')
          continue
        }
        if(path.includes(candidate)||added.has(candidate)){record('same','repeated state');continue}
        let passed
        try{passed=await verify(structuredClone(link))}
        catch{record('unresolved','rule failed');continue}
        if(passed!==true){record('unresolved','rule did not confirm the change');continue}
        record('child',basis)
        added.add(candidate)
        next.push([...path,candidate])
      }
    }
    if(next.length)await visit(next,depth+1)
  }
  await visit([[root]],0)
  return log
}
