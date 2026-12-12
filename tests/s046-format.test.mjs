import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,calibration,packets,parse,read,sha,schedule,json} from './s046/packets.mjs'
import {full} from './s046/full.mjs'
import {explore} from './research/explore.mjs'
import {verify} from './s046/verify.mjs'
test('reject all four Stage 4.5 lines, field swaps and placeholder grounds',()=>{
  const old=read('../s045/pilot/outcomes.jsonl').trim().split('\n').map(JSON.parse)
  assert.equal(old.length,4)
  for(const {output} of old){
    const parts=output.text.split(' | ')
    assert.equal(parts[0],'END')
    assert.equal(parse(output.text,['X2']).rows.length,0)
    ;[parts[0],parts[1]]=[parts[1],parts[0]]
    assert.equal(parse(parts.join(' | '),['X2']).rows.length,0)
  }
  assert.equal(parse('[{"id":"X2","relation":"effect","basis":"END"}]',['X2']).rows.length,0)
})
test('both live calibration formats reach the intended routes',async()=>{
  const logs=read('calibration.jsonl').trim().split('\n').map(JSON.parse)
  assert.deepEqual(logs.map(x=>x.arm),['Full','Compact'])
  for(const row of logs){
    const p=packets(calibration,row.arm)[0]
    assert.equal(row.inputSha256,p.sha256)
    assert.equal(row.outputSha256,sha(row.output))
    const res=parse(row.output,p.ids)
    assert.deepEqual(res.errors,[])
    const fn=row.arm==='Full'?full:explore
    const inputs=JSON.parse(p.input.split('\n').at(-1)).candidates.map(x=>({...x,parent:calibration.root,mode:'F'}))
    const events=await fn(calibration.root,'F',inputs,{review:async()=>res.rows,verify:x=>x.candidate==='The total is RM15.' && 3*5===15})
    assert.deepEqual(events.filter(x=>x.id).map(x=>x.action),row.arm==='Full'?['advance']:['advance','attach'])
  }
})
test('freeze case order, equal items, matching parent contexts and review limits',()=>{
  assert.equal(cases.length,6)
  const grouped=schedule()
  assert.equal(grouped.length,26)
  for(const [i,c] of cases.entries()){
    const frames=grouped.filter(x=>x.case===c.case)
    assert.equal(frames[0].arm,i%2?'Compact':'Full')
    const unpack=arm=>frames.filter(x=>x.arm===arm).flatMap(p=>{
      const {candidates,...parent}=JSON.parse(p.input.split('\n').at(-1))
      return candidates.map(x=>({...parent,...x}))
    })
    const ids=unpack('Full')
    assert.deepEqual(ids,unpack('Compact'))
    assert.deepEqual(ids.map(x=>x.id),c.proposals.map(x=>x[0]))
    assert(ids.length<=6)
  }
  assert.equal(verify({id:'K7',mode:'F',candidate:'stale',parent:cases[0].root}),false)
  assert.equal(json('key.json').labels.length,18)
})
