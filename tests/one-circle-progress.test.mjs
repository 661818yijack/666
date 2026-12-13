import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProgress,summarize} from '../tools/progress.mjs'
import {cases} from './one-circle/h01-score.mjs'

function temp(t) {
  const dir=mkdtempSync(join(tmpdir(),'progress-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}

test('hard interruption preserves the plan and both starts',()=>{
  const rows=execFileSync(process.execPath,['tests/one-circle/progress-pilot.mjs'],
    {encoding:'utf8',stdio:'pipe'}).trim().split('\n').map(JSON.parse)
  assert.deepEqual(rows.map(r=>r.event),['plan','start','result','start'])
  assert.equal(rows[0].commit,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim())
  assert.ok(rows.every(r=>Number.isFinite(Date.parse(r.at))))
})

test('out of order completions, errors, skips and invalid transitions',t=>{
  const file=join(temp(t),'run.jsonl')
  const ids=['a','b','c','d']
  assert.throws(()=>createProgress(['a','a'],{file}))
  const p=createProgress(ids,{file})
  assert.throws(()=>createProgress(ids,{file}))
  p.start('a')
  p.start('b')
  assert.throws(()=>p.start('a'))
  assert.throws(()=>p.skip('a'))
  assert.throws(()=>p.result('c','valid'))
  assert.throws(()=>p.result('a','secret'))
  p.result('b','malformed')
  p.result('a','valid')
  p.skip('c')
  p.start('d')
  p.result('d','error')
  assert.throws(()=>p.result('d','valid'))
  assert.deepEqual(summarize(file).finished,[
    {id:'a',status:'valid'},{id:'b',status:'malformed'},{id:'d',status:'error'}])
  assert.deepEqual(summarize(file).skipped,['c'])
})

// Exercise the documented copied runner with a local stand-in for inference.
for (const mode of ['judge','matrix','generate','revise','error']) test('offline H01 '+mode,t=>{
  const dir=temp(t)
  const runner=join(dir,'run.mjs')
  copyFileSync('tests/one-circle/h01-v2-model.mjs',runner)
  const pkg=join(dir,'node_modules/node-llama-cpp')
  mkdirSync(pkg,{recursive:true})
  writeFileSync(join(pkg,'package.json'),JSON.stringify({main:'index.mjs'}))
  writeFileSync(join(pkg,'index.mjs'),`
    let n=0
    const seq={contextSize:99999, clearHistory(){}, async *evaluate(){
      if(process.argv[2]==='error') throw Error('private failure')
      yield n++
    }}
    const model={tokenize:()=>[],detokenize:([i])=>i%2?'private invalid':'**YES** private',
      createContext:()=>({getSequence:()=>seq})}
    export const getLlama=()=>({loadModel:()=>model})
  `)
  const file=join(dir,'progress.jsonl')
  const trials=join(dir,'trials.jsonl')
  writeFileSync(trials,cases.flatMap(([id])=>[true,false].map(audit=>
    JSON.stringify({id,audit,step2:audit?{scenarios:[]}:null}))).join('\n'))
  const result=spawnSync(process.execPath,[runner,mode,mode==='error'?'matrix':mode,
    ...(mode==='judge'?[trials]:mode==='revise'?['tests/one-circle/h01-v2-evidence.json']:[])],
    {encoding:'utf8',env:{...process.env,H01_PROGRESS_FILE:file}})
  const log=readFileSync(file,'utf8')
  assert.doesNotMatch(log,/private|YES|prompt|scenarios|grade|raw|token/i)
  const {finished,skipped,noResult,notStarted}=summarize(file)
  if (mode==='error') {
    assert.equal(result.status,1)
    assert.match(result.stderr,/private failure/)
    assert.equal(finished.length,cases.length)
    assert.ok(finished.every(r=>r.status==='error'))
    return
  }
  assert.equal(result.status,0,result.stderr)
  const outputs=result.stdout.trim().split('\n').map(JSON.parse)
  assert.equal(noResult.length+notStarted.length,0)
  assert.equal(finished.length,mode==='judge'?12:mode==='matrix'?44:24)
  assert.equal(skipped.length,mode==='judge'?12:0)
  const byId=new Map(finished.map(r=>[r.id,r.status]))
  for (const r of outputs) {
    const flags=mode==='matrix'?[r.cited,r.faithful]:[r.audit]
    const id=[mode,r.id,...flags].join(':')
    assert.equal(byId.get(id),r.grade==='**YES** private'?'valid':'malformed')
    byId.delete(id)
  }
  assert.equal(byId.size,0)
})
