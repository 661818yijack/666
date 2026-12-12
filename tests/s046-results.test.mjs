import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,compare,route,trace} from './s046/compare.mjs'
import {cases,json,read} from './s046/packets.mjs'

const arms=['Full','Compact']
const calls=collect()
const result=await compare()
const rows=source=>calls.filter(c=>c.arm===source).flatMap(c=>c.rows)
const step=(path,id)=>path.steps.find(x=>x.id===id)

test('S04.6 reproduces the committed report data from 26 distinct calls and 36 reviews',()=>{
  assert.equal(JSON.stringify(result,null,2)+'\n',read('results.json'))
  assert.equal(result.elapsedMs,242488)
  assert.equal(calls.length,26)
  assert.deepEqual(result.reviewDifferences,[])
  assert.equal(result.basisTextDifferences.length,18)
  for (const arm of arms) {
    assert.deepEqual(rows(arm).map(x=>x.id),json('key.json').labels.map(x=>x.id))
    const {total,byCase}=result.sources[arm]
    assert.deepEqual(total.errors,[])
    assert.deepEqual(total.wrongRelations,[])
    assert.equal(total.acceptedRows,18)
    const ns=Object.values(byCase).map(t=>t.calls)
    assert.deepEqual(ns,arm==='Full'?[4,4,3,3,2,2]:[2,2,1,1,1,1])
    assert.deepEqual([total.inputBytes,total.outputBytes,total.openMs,total.registeredMs],
      arm==='Full'?[21789,2485,59794,338190]:[10395,2384,34339,153095])
  }
})

test('S04.6 all four replays match the frozen actions, placements, states, depths and stop conditions',()=>{
  for(const source of arms){
    const trial=result.trials[source]
    assert.deepEqual(trial.changed,[])
    for(const policy of arms){
      const {score,paths}=trial[policy]
      assert.deepEqual(score,{actions:{advance:6,attach:10,hold:2},missed:[],wrong:[],actionMismatch:[],
        placement:[],state:[],depth:[],reason:[],terminalMismatch:[],explicitPointers:policy==='Full'?18:0})
      assert.deepEqual(paths.map(p=>Math.max(...p.steps.map(s=>s.depth))),[2,2,1,1,0,0])
      assert.deepEqual(paths.flatMap(p=>p.leafEvents.map(e=>e.reason)),Array(4).fill('no proposals supplied'))
      assert.deepEqual(paths.map(p=>p.terminal.stop),['resolved','resolved','resolved','resolved','direct','clarify'])
      const peer=step(paths[2],'C9'), check=step(paths[2],'Z1')
      assert.equal(peer.target,cases[2].origin)
      assert.equal(peer.pointer,policy==='Full'?'explicit':'derived')
      assert.equal(check.target,cases[2].root)
      assert.equal(step(paths[3],'H3').target,'H3')
      assert.equal(step(paths[4],'F7').target,'F7')
    }
  }
})

test('S04.6 never supplies an absent Full pointer from the expected placement',()=>{
  const c=cases[2]
  const fake=[{id:'C9',path:[c.root],action:'attach',reason:'peer',destination:'origin'}]
  const peer=step(trace(c,fake,'Full'),'C9')
  assert.equal(peer.pointer,'missing')
  assert.equal(peer.target,undefined)
})

test('S04.6 incomplete or diverted paths cannot be read as resolutions',async()=>{
  const rs=rows('Full')
  for(const arm of arms){
    const path=await route(cases[0],rs.filter(r=>r.id!=='K7'),arm)
    assert.equal(step(path,'K7').reason,'invalid review')
    assert.equal(step(path,'Y2').reason,'parent never advanced')
    assert.equal(path.terminal.stop,'incomplete')
    const partial=await route(cases[0],rs.map(r=>r.id==='Y2'?{...r,relation:'check'}:r),arm)
    assert.equal(partial.terminal.last,'K7')
    assert.equal(partial.terminal.stop,'incomplete')
    for(const [index,id] of [[4,'J2'],[5,'U1'],[5,'R6']]){
      const changed=await route(cases[index],rs.filter(r=>r.id!==id),arm)
      assert.equal(changed.terminal.stop,'incomplete')
    }
  }
})

test('S04.6 an unsupported effect is held even when the reviewer says to advance',async()=>{
  const rs=rows('Compact').map(r=>r.id==='M8'?{...r,relation:'effect'}:r)
  for(const arm of arms){
    const path=await route(cases[0],rs,arm)
    assert.equal(step(path,'M8').reason,'rule did not confirm the change')
    assert.equal(step(path,'M8').action,'hold')
    assert.equal(step(path,'M8').depth,0)
    assert.equal(path.terminal.stop,'incomplete')
  }
})
