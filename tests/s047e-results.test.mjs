import test from 'node:test'
import assert from 'node:assert/strict'
import {read,runs,parse} from './s047e/engine.mjs'
import {render} from './s047e/forecasts.mjs'
import {evaluate,replay,compare} from './s047e/compare.mjs'
const data=evaluate(),logs=read('trials.jsonl').trimEnd().split('\n').map(JSON.parse)

test('S04.7 E saved data and every public sentence reproduce from the submitted records',()=>{
  assert.equal(JSON.stringify(data,null,2)+'\n',read('results.json'))
  assert.equal(render(),read('../../docs/research/s04-7e-forecasts.md'))
  assert.equal(logs.length,24)
  assert.equal(new Set(logs.map(([x])=>x.id)).size,24)
  assert(logs.every(([a,n,f],i)=>Object.keys(parse(runs[i].b,n.text,f.text).lines).length===6))
})
test('S04.7 E rejects mismatched inputs, premature reports, missing notes and modified submissions',()=>{
  for(const mutate of [x=>x[0].input='bad',x=>x[2].at=x[0].at,x=>x.splice(1,1),x=>x[2].text+=' changed']){
    const rows=structuredClone(logs[0])
    mutate(rows)
    assert.throws(()=>replay(runs[0],rows))
  }
})
test('S04.7 E both conditions preserved all setting-specific routes and endpoints',()=>{
  for(const arm of ['D','E']){
    const a=data[arm]
    const extra=arm==='D'?2:0
    assert.equal(a.valid,12)
    assert.deepEqual(a.prefix,{required:144,missed:0,extra})
    for(const type of ['route','outcome'])assert.deepEqual(a[type],{required:62,missed:0,extra})
    assert.equal(a.duplicates,0)
  }
  assert.deepEqual(data.results.filter(x=>x.avoidable).map(x=>[x.run,x.prefix.extra]),[['Q51D',['Da','Dm']]])
  assert.deepEqual([data.D.avoidable,data.E.avoidable],[2,0])
})
test('S04.7 E matched decision rule rejects an advantage confined to one pair',()=>{
  assert.equal(data.pairs.length,12)
  assert.deepEqual(data.counts,{betterTasks:1,betterOrders:1,protectedLosses:[]})
  assert.equal(data.passesNumericRule,false)
  const d=data.results[0],e=structuredClone(d)
  e.route.missed.push('Fpqx*')
  assert.deepEqual(compare(d,e).route.newMisses,['Fpqx*'])
})
test('S04.7 E counters include both the scope note and forecasts',()=>{
  const {D,E}=data
  assert.deepEqual([D.inputBytes,E.inputBytes,D.outputBytes,E.outputBytes],[35604,38904,12695,12611])
  assert.deepEqual([D.words,E.words,D.totalMs,E.totalMs,D.noteMs,E.noteMs],[2187,2178,136887,141763,42141,52739])
  for(const [arm,expected] of [['D',2043],['E',2034]]){
    let words=0
    for(const [a,n,f] of logs)if(a.id.endsWith(arm)){
      words+=n.text.trim().split(/\s+/).length
      for(const line of f.text.split('\n'))words+=line.trim().split(/\s+/).length-2
    }
    assert.equal(words,expected)
  }
})
