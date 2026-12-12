import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {writer,events,replay,partition,hash} from './s045/recorder.mjs'

function experiment(t,inputs,responses) {
  const dir=mkdtempSync(join(tmpdir(),'s045-fixture-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const fixture={id:'orders',elements:['order statuses','amounts'],direction:'F',branches:['Trace'],cap:7,...inputs}
  const agent=writer(dir,[fixture])
  for (const line of responses){
    const request=agent.dispatch(fixture.id)
    agent.record(request.attempt,line)
  }
  return replay(events(dir),true,[fixture]).runs.get(fixture.id)
}

// These are fixture rules, not a claim about the original incident.
function compute(keep){
  const orders=[{id:'A',rm:100,status:'active'},{id:'B',rm:30,status:'cancelled'}]
  const file=orders.map(({id,rm,status})=>keep?{id,rm,status}:{id,rm})
  const imported=file.map(row=>({...row,status:row.status??'active'}))
  const included=imported.filter(row=>row.status==='active')
  const total=included.reduce((n,row)=>n+row.rm,0)
  const alert=total>120
  return [
    ['export',file.map(row=>row.status??'absent').join(',')],
    ['import',imported.map(row=>row.status).join(',')],
    ['ids',included.map(row=>row.id).join(',')],
    ['total',String(total)], ['alert',String(alert)], ['batch',alert?'hold':'proceed']
  ]
}
test('forward fixture. Replay original, then recompute after one root change',t=>{
  for(const keep of [false,true]){
    const fields=compute(keep)
    const phrases=['Export statuses','Default absent statuses to active','Include active rows','Add the selected amounts','Compare against RM120','Apply the alert decision']
    const records=fields.map(([k,v],i)=>[i===5?'LIMIT':'MORE',phrases[i],k+'='+v,'Fixture rule '+(i+1),phrases[i+1]??'Batch disposition known'].join(' | '))
    const x=experiment(t,{context:'Active RM100 and cancelled RM30. Apply export setting.',initial:{keep}},
      ['SPLIT | Trace the export | keep='+keep+' | Fixture input | Follow the order file',...records])
    const leaf=x.finished.at(-1)
    assert.equal(leaf.depth,6)
    assert.deepEqual(leaf.after.data,keep?
      {keep:'true',export:'active,cancelled',import:'active,cancelled',ids:'A',total:'100',alert:'false',batch:'proceed'}:
      {keep:'false',export:'absent,absent',import:'active,active',ids:'A,B',total:'130',alert:'true',batch:'hold'})
    assert.equal(leaf.later.length,0)
    for (let i=1;i<=6;i++)assert.equal(x.requests[i].from,x.finished[i-1].to)
  }
})
test('reverse fixture. Third attempt is blocked, still at depth two',t=>{
  const x=experiment(t,{direction:'R',context:'Why is the total RM30 too high?'},[
    'SPLIT | Investigate an overcount | excess=30 | given | Check selected rows',
    'MORE | The cancelled order entered the sum | ids=A,B | calculation list | Why did B pass?',
    'MORE | The imported row was active | status=active | imported row | Did export omit status?',
    'BLOCKED | NONE | NONE | No export record | Obtain original export to distinguish missing from wrong status'
  ])
  const last=x.finished.at(-1)
  assert.equal(x.requests.at(-1).target,3)
  assert.equal(last.depth,2)
  assert.equal(last.result,null)
  assert.equal(last.to,x.finished.at(-2).to)
  assert.deepEqual(last.changes,[])
  assert.match(last.reason,/original export/)
})
test('seventh element, alternative or link retains origin and restarts at zero',()=>{
  const state={a:1}
  for(const kind of ['element','alternative','link']){
    const values=kind==='link'?['7']:['1','2','3','4','5','6','7']
    const x=partition(values,'P',state,kind==='link'?6:0,kind)
    assert.equal(x.active.length,values.length-1)
    assert.deepEqual(x.later,[{origin:'P',from:hash(state),stage:2,level:0,kind,item:'7'}])
  }
})
test('a complete recording can still require a semantic rejection',t=>{
  const x=experiment(t,{context:'Is B included?'},[
    'SPLIT | Check the calculation | included=unknown | request | Check B',
    'MORE | Inclusion unknown | included=unknown | no records | Check B again',
    'RESOLVED | Inclusion unknown | included=unknown | same records | Mark complete'
  ])
  const leaf=x.finished.at(-1)
  assert.equal(leaf.depth,2) // connected only
  assert.equal(leaf.changes[0].old,leaf.changes[0].value)
  assert.equal(leaf.after.data.included,'unknown')
})
test('the next case cannot open in front of a scheduled root',t=>{
  const dir=mkdtempSync(join(tmpdir(),'s045-order-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  assert.throws(()=>writer(dir).dispatch('S074'),/root order/)
  assert.deepEqual(events(dir),[])
})
