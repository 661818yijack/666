import test from 'node:test'
import assert from 'node:assert/strict'
import {read,runs,tasks,apply,active} from './s047/engine.mjs'
import {report,frozen,replay,dependencies} from './s047/score.mjs'
import {audit} from './s047/coverage.mjs'

const data=await report(),logs=read('trials.jsonl').trim().split('\n').map(JSON.parse)
test('S04.7 reproducible replay matches all 24 frozen runs and 50 proposals',()=>{
  assert.equal(JSON.stringify(data,null,2)+'\n',read('results.json'))
  assert.equal(logs.length,24)
  assert.equal(new Set(logs.map(x=>x[0].run)).size,24)
  assert.deepEqual(logs.map(x=>x[0].run),runs.map(x=>x.run))
  const rev=data.results.flatMap(x=>x.attempts)
  assert.equal(rev.length,50)
  assert(rev.every(x=>x.action==='advance' && x.lostFromParent===0))
  assert(data.results.every(x=>x.status==='active pass' && x.depth===x.used && x.used<=6))
})
test('S04.7 rejects forged inputs, forged advances, open sessions and reversed timestamps',async()=>{
  const lock=frozen()
  for(const mutate of [x=>x[0].packet='stale',x=>x[2].next.passed=0,x=>x.splice(1),x=>x[2].at=lock.created]){
    const copy=structuredClone(logs[0])
    mutate(copy)
    await assert.rejects(()=>replay(runs[0],copy,lock))
  }
})
test('S04.7 visible success masks failures in the three partially specified machines',()=>{
  for(const [arm,solved,passed,used] of [['D',3,96425,16],['A',3,95591,12],['P',3,96519,11],['B',3,96742,11]]){
    const x=data.arms[arm]
    assert.deepEqual([x.activeSolved,x.solved,x.passed,x.proposals],[6,solved,passed,used])
  }
  for(const r of data.results){
    const t=tasks.find(t=>t.id===r.id)
    assert.equal(r.hidden===16384,t.spec==='documented')
    assert.equal(r.hidden===16384,r.table===t.gold.join('/'))
  }
})
test('S04.7 paired comparisons include ties and distinguish net gains from lost behavior',()=>{
  for(const [key,expected] of [['analogy',[1,9,2,-4]],['partial',[3,9,0,-6]]]){
    const a=data[key].all
    assert.equal(data[key].paired.length,12)
    assert.deepEqual([a.wins,a.ties,a.losses,a.proposalDelta],expected)
    assert.equal(a.solvedGains+a.solvedLosses,0)
    assert.equal(a.qualifies,false)
  }
  const r=data.partial.paired.find(x=>x.id==='T6' && x.pair==='P-D')
  assert.deepEqual([r.gain,r.lost,r.delta],[342,248,94])
})
test('S04.7 dependency requires an earlier edit affecting the prefix of the new witness',()=>{
  const r=data.results.find(x=>x.run==='T2D')
  assert.deepEqual(r.attempts.map(x=>x.chain),[1,2,3,3,2])
  assert.equal(dependencies(r.attempts,r.table,'b').chain,1)
  assert.deepEqual(data.results.map(x=>x.longestChain).sort(),[...Array(13).fill(1),...Array(9).fill(2),3,3])
  assert.equal(data.results.flatMap(r=>r.attempts.slice(1)).filter(x=>x.sources.length).length,26)
})
test('S04.7 exposure and reported use differ, every draft recipient preserved all given cells',()=>{
  const used = re=>data.results.filter(x=>x.attempts.some(a=>re.test(a.source))).length
  assert.equal(used(/[ab]/),6)
  assert.equal(used(/[pb]/),11)
  for(const {id,arm,attempts} of data.results)if('PB'.includes(arm)){
    const mask=tasks.find(t=>t.id===id).partial.join('/')
    for(const x of attempts)assert([...mask].every((v,i)=>v==='?'||v===x.after[i]))
  }
})
test('S04.7 exploratory probes target all uncovered transitions and distinguish the 12 incomplete results',()=>{
  const audits=audit(data.results)
  assert.equal(read('probes.json'),JSON.stringify(audits,null,2)+'\n')
  assert.equal(audits.filter(a=>a.firstFailure && a.firstFailure<=6).length,11)
  assert.deepEqual(audits.filter(a=>a.firstFailure>6).map(x=>[x.run,x.firstFailure]),[['T6B',8]])
  assert.equal(audits.flatMap(a=>a.outcomes).length,172)
  audits.forEach(({outcomes,firstFailure},i)=>{
    const r=data.results[i],t=runs[i].t
    assert.equal(firstFailure===null,r.hidden===16384)
    const covered=new Set()
    for(const w of active(t)){
      const from='0'+apply(r.table,w)
      Array.from(w,(e,j)=>covered.add(from[j]+e))
    }
    for(const o of outcomes){
      assert(!covered.has(o.cell))
      covered.add(o.cell)
      assert.equal(o.actual,apply(r.table,o.word))
      assert.equal(o.expected,apply(t.gold.join('/'),o.word))
    }
    assert.equal(covered.size,24)
  })
})
