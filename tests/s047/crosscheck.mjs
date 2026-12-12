import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { evaluate } from './independent.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const tasks=JSON.parse(read('tasks.json'))
const logs=read('trials.jsonl').trimEnd().split('\n').map(JSON.parse)
const results=JSON.parse(read('results.json'))
const rows=new Map(results.results.map(r=>[r.run,r]))
assert.equal(logs.length,24)
assert.equal(rows.size,24)
assert.deepEqual(new Set(logs.map(log=>log[0].run)),new Set(rows.keys()))
let attempts=0, baselines=0
for(const task of tasks) {
  const tables=[]
  for(const log of logs) {
    const name=log[0].run
    if(!name.startsWith(task.id)) continue
    assert.equal(rows.get(name).table,log.at(-1).next.table)
    for(let i=2;i<log.length;i+=2) {
      assert.equal(log[i].action,'advance')
      assert.equal(log[i].next.table,log[i-1].args[0])
      tables.push({run:[name,i/2-1],table:log[i].next.table.split('/')})
    }
  }
  const result=evaluate(task,tables)
  assert.equal(result.coverage.hidden,24)
  assert.equal(result.partial_count,12)
  assert.equal(result.conflicts.partial_gold,0)
  const saved=results.inputs.find(x=>x.id===task.id)
  for(const [src,dst] of [['self','base'],['analog','analog'],['partial','draft']]) {
    for(const k of ['active','hidden']) assert.equal(result.scores[src][k],saved[dst][k])
    baselines++
  }
  for(const x of result.runs) {
    const [name,n]=x.run, a=rows.get(name).attempts[n]
    assert.deepEqual([x.active,x.hidden,x.lost_active,x.lost_hidden],[a.active,a.hidden,0,0])
    attempts++
  }
}
assert.equal(attempts,50)
assert.equal(baselines,18)
console.log('Matched 50 retained revisions, 24 sessions and 18 baselines.')
