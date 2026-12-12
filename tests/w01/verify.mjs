import { run, selfTest } from './independent.mjs'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import Ajv from 'ajv/dist/2020.js'

const read=name=>JSON.parse(readFileSync(join(import.meta.dirname,name)))
function close(x,y) {
  if(x===null || y===null) assert.equal(x,y)
  else assert(Math.abs(x-y)<=Math.max(1e-12,1e-10*Math.max(Math.abs(x),Math.abs(y))),x+' vs '+y)
}
function verify(ref,actual) {
  for(const key of ['opening','conditional']) {
    const group=ref[key], row=actual[key]
    assert.equal(group.eligible,row.total)
    assert.equal(group.common.n,row.n)
    for(const arm of 'ABC') {
      close(row[arm],group.common[arm])
      assert.equal(group[arm].missing,row.missing[arm])
    }
  }
}
selfTest()
const files=Array.from({length:6},(_,i)=>read('data/'+i+'.json'))
const n=Math.min(...files.flatMap(f=>Object.values(f.months).map(rows=>rows.length)))
for(const f of files) for(const k of Object.keys(f.months)) f.months[k]=f.months[k].slice(0,n)
const ref=run(files), result=read('results.json')
verify(ref.overall,result.overall)
for(const [key,value] of Object.entries(ref.by_horizon)) verify(value,result.horizon[key])
for(const [key,value] of Object.entries(ref.by_repo)) verify(value,result.project[key])
for(const [key,value] of Object.entries(ref.captures.fraction)) close(result.capture[key],value)
const validate=new Ajv({strictTypes:false}).compile(read('flow.schema.json'))
assert.equal(new Set(result.byMonth.map(x=>x.month)).size,12)
assert.equal(result.byMonth.length,12)
for(const {month,picks} of result.byMonth) {
  assert.deepEqual(ref.captures.by_month[month].picks,picks,month)
  const records=JSON.parse(execFileSync(process.execPath,[join(import.meta.dirname,'compare.mjs'),'records',month]))
  assert.deepEqual(Object.keys(records).sort(),['A','B','C'])
  for(const [arm,record] of Object.entries(records)) {
    assert.equal(arm,record.arm)
    assert.equal(record.asOf,month)
    assert(validate(record),JSON.stringify(validate.errors))
    assert(!validate({...record,missing:'bad'}))
  }
}
console.log('Validated 36 monthly records, overall, day and project scores and 60 rankings.')
