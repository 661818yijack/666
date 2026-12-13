import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProgress} from '../tools/progress.mjs'
import {data} from './one-circle/h01-v2-request.mjs'
import {classify} from './one-circle/h01-grade.mjs'

function replay(t,rows,change=()=>{},prefix='matrix'){
  const root=mkdtempSync(join(tmpdir(),'h01-match-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const file=join(root,'progress.jsonl'),output=join(root,'rows.jsonl')
  const ids=rows.map(x=>[prefix,x.id,x.cited,x.faithful].join(':'))
  const p=createProgress(ids,{file,commit:'1'.repeat(40)})
  ids.forEach(id=>p.start(id))
  rows.forEach((row,i)=>p.result(ids[i],classify(row.grade)?'valid':'malformed'))
  const copy=structuredClone(rows)
  change(copy)
  writeFileSync(output,copy.reverse().map(r=>JSON.stringify(r)).join('\n'))
  return spawnSync(process.execPath,['tests/one-circle/h01-matched-score.mjs',file,output],{encoding:'utf8'})
}
test('matched scoring reproduces archived counts in arbitrary completion order',t=>{
  const r=replay(t,data.matrix)
  assert.equal(r.status,0,r.stderr)
  assert.deepEqual(JSON.parse(r.stdout).stats,{correct:36,miss:1,falseAlarm:7,malformed:0,noContextCorrect:1,flips:3})
})
test('matched control counts malformed grades as errors',t=>{
  const rows=structuredClone(data.matrix)
  rows[0].grade='unknown'
  const r=replay(t,rows,undefined,'matrix-control')
  assert.equal(r.status,0,r.stderr)
  assert.equal(JSON.parse(r.stdout).stats.malformed,1)
})
test('missing, duplicated or status-mismatched answers fail scoring',t=>{
  for(const change of [r=>r.pop(),r=>{r[0]=r[1]},r=>{r[0].grade='?'}]){
    assert.equal(replay(t,data.matrix,change).status,1)
  }
})
