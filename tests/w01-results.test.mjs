import assert from 'node:assert/strict'
import test from 'node:test'
import {evaluate,forecast,loss,logs} from './w01/compare.mjs'
import {arms,days,loadData,months,repos,json,read,sha,sum} from './w01/flow.mjs'

const data=loadData(),{results:r,view}=evaluate(data)
const close=(a,b)=>assert(Math.abs(a-b)<1e-11)
test('W01 provenance is fixed and all 126 cohorts are unique and complete',()=>{
  assert.equal(sha(read('inputs.json')),'c8291134bb2cb2bf74357fecd53663bc5ed6336935b839b389790ce4a1dbda46')
  assert.equal(data.length,6)
  for(const sample of data){
    assert.equal(Object.keys(sample).length,21)
    assert(Object.values(sample).every(rows=>rows.length===30))
    assert.equal(new Set(Object.values(sample).flat().map(row=>row[0])).size,630)
  }
})
test('W01 forecast state is reproducible and does not read the scored month',()=>{
  assert.deepEqual(r,json('results.json'))
  assert.deepEqual(forecast(data,11).records,json('december.json'))
  for(const [i,m] of months.entries()){
    const blind=data.map(db=>Object.fromEntries(Object.entries(db).filter(([name])=>name<m)))
    assert.deepEqual(forecast(data,i),forecast(blind,i))
  }
})
test('W01 histories have linked changes, nonincreasing probabilities and unit total mass',()=>{
  let prior,checks=0
  for(const [i,m] of months.entries()){
    const f=forecast(data,i),now=logs(data,i)
    assert.equal(now.length,108)
    now.forEach((x,n)=>{
      assert.equal(x.month,m)
      assert.deepEqual(x.previous,prior?prior[n].next:null)
      assert.equal(x.entered,f.histories[0].recent)
      assert(x.next.why && x.basis.length)
      checks++
    })
    for(const arm of arms)for(const row of f.decoded[arm]){
      let s=1
      for(const link of row){
        assert(link.weight>=0 && link.weight<=1)
        assert(link.fromOpening<=s && link.fromOpening>=0)
        close(s*link.weight,link.fromOpening)
        s=link.fromOpening
      }
      close(s+sum(row.map(x=>x.closesInInterval)),1)
    }
    prior=now
  }
  assert.equal(checks,1296)
})
test('W01 records preserve evidence and distinguish local from overall likelihood',()=>{
  const x=view.rows.find(x=>x.month===11&&x.repo===5)
  assert.deepEqual(x.A,[24,22,21,18,14,12])
  const end=logs(data,11).filter(y=>y.level===6&&y.repo==='nodejs/node')
  close(end[0].next.fromOpening,12/30)
  close(end[0].next.weight,12/14)
  close(end[1].next.fromOpening,(12/30+72/150)/2)
  close(end[1].next.weight,44/49)
  assert.deepEqual(end[0].next,end[2].next)
})
test('W01 squared error uses individual binary events and shared support',()=>{
  const cell=(a,b)=>({n:4,risk:4,hits:1,pred:Object.fromEntries(arms.concat('pooled').map(k=>
    [k,{weight:k==='B'?b:a,fromOpening:k==='B'?b:a}]))})
  const v=loss([cell(.25,.5),cell(null,.5)],true)
  assert.equal(v.n,4)
  assert.equal(v.total,8)
  assert.equal(v.A,.1875)
  assert.equal(v.B,.25)
  assert.equal(v.missing.B,0)
  assert.equal(v.missing.A,4)
  assert.equal(r.overall.opening.n,12960)
  assert.equal(r.overall.conditional.n,8739)
  for(const arm of arms){
    assert.equal(sum(r.calibration[arm].map(x=>x.n)),12960)
    const mean=sum(days.map(d=>r.horizon[d].opening[arm]))/6
    close(mean,r.overall.opening[arm])
  }
})
test('W01 comparisons keep all six projects and enforce the two-slot ranking',()=>{
  assert.equal(view.rows.length,repos.length*months.length)
  for(const row of r.byMonth){
    for(const [k,pick] of Object.entries(row.picks)){
      assert.equal(pick.length,2)
      assert.equal(new Set(pick).size,2)
      close(row.captured[k],sum(pick.map(i=>row.realized[i])))
      assert(row.captured[k]<=row.captured.oracle+1e-11)
    }
  }
  assert.deepEqual(r.accuracy,{wins:10,ties:0,losses:2})
  assert.deepEqual(r.targeting,{wins:2,ties:10,losses:0})
  assert.equal(r.consistentB,true)
  assert.equal(r.consistentC,false)
  assert.equal(r.overall.opening.C,r.overall.opening.A)
  assert(r.overall.opening.pooled<r.overall.opening.B)
  assert(r.omit['nodejs/node'].capture.C<r.omit['nodejs/node'].capture.A)
})
