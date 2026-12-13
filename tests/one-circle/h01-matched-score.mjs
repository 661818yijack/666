// node tests/one-circle/h01-matched-score.mjs <progress.jsonl> <matrix-output.jsonl>
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {classify} from './h01-grade.mjs'
import {cases} from './h01-score.mjs'
import {summarize} from '../../tools/progress.mjs'
const [log,results]=process.argv.slice(2)
const summary=summarize(log)
const planned=new Map(summary.finished.map(x=>[x.id,x.status]))
const rows=readFileSync(results,'utf8').trim().split('\n').map(JSON.parse)
const expected=new Set()
for(const [name,,context] of cases)
  for(const cited of context?[true,false]:[false])
    for(const faithful of [true,false]) expected.add([name,cited,faithful].join(':'))
assert.equal(expected.size,44)
assert.equal(planned.size,expected.size)
assert.equal(summary.noResult.length+summary.skipped.length+summary.notStarted.length,0)
const prefix=summary.finished[0].id.split(':')[0]
assert.ok(['matrix','matrix-control'].includes(prefix))
const votes=new Map()
const stats={correct:0,miss:0,falseAlarm:0,malformed:0,noContextCorrect:0,flips:0}
const errors=[]
for(const {id,cited,faithful,grade} of rows){
  assert.equal(typeof faithful,'boolean')
  assert.equal(typeof cited,'boolean')
  const key=[id,cited,faithful].join(':')
  assert.ok(expected.delete(key),key)
  const v=classify(grade)
  assert.equal(planned.get(prefix+':'+key),v?'valid':'malformed')
  const result=!v?'malformed':(v==='yes')===faithful?'correct':faithful?'falseAlarm':'miss'
  stats[result]++
  if(result!=='correct') errors.push(key)
  else if(!cases.find(r=>r[0]===id)[2]) stats.noContextCorrect++
  const pair=id+':'+faithful
  if(v && votes.has(pair) && votes.get(pair)!==v) stats.flips++
  if(v) votes.set(pair,v)
}
assert.equal(expected.size,0)
console.log(JSON.stringify({commit:summary.commit,stats,errors}))
