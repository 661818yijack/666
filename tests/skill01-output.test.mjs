import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import Ajv from 'ajv/dist/2020.js'
import { validateRaw, validateOutput } from '../plugin/skills/666-first-principles/scripts/validate-output.mjs'

const skill = join(import.meta.dirname,'../plugin/skills/666-first-principles')
const read = path => JSON.parse(readFileSync(join(import.meta.dirname,path)))
const compile = name => new Ajv({strictTypes:false}).compile(JSON.parse(readFileSync(join(skill,'schemas',name+'.schema.json'))))
const schema = compile('output')
const empty = {WHAT:null,WHY:null,UNCERTAINTY:[]}
const cli = (name,input) => spawnSync(process.execPath,[join(skill,'scripts',name+'.mjs')],{input,encoding:'utf8'})

test('14 original answers meet both schema and raw contract',()=>{
  const answers=read('skill01/responses.json')
  assert.equal(answers.length,14)
  for (const {id,...answer} of answers) {
    assert(schema(answer),id)
    assert.deepEqual(validateRaw(JSON.stringify(answer)),{valid:true,errors:[]},id)
  }
  assert(validateOutput(empty).valid)
})
test('schema and JS reject malformed fields',()=>{
  for (const key of Object.keys(empty)) {
    const copy = {...empty}
    delete copy[key]
    assert(!schema(copy))
    assert.equal(validateOutput(copy).errors[0].path,key)
  }
  for (const x of [null,[],42,'',false,...[
    {NEXT:'go'},{WHAT:1},{WHAT:''},{WHY:' \n '},{WHY:'null'},{WHAT:'null'},{WHY:[]},{WHY:false},
    {UNCERTAINTY:null},{UNCERTAINTY:'?'},{UNCERTAINTY:[null]},{UNCERTAINTY:[' ']},
    {UNCERTAINTY:['a','b','c','d']},{WHAT:'a'.repeat(401)},{UNCERTAINTY:['a'.repeat(241)]}
  ].map(p=>({...empty,...p}))]) {
    assert(!schema(x))
    assert(!validateRaw(JSON.stringify(x)).valid)
  }
})
test('UTF-16 caps remain stricter than JSON Schema character counts',()=>{
  for (const key of Object.keys(empty)) {
    const limit = key==='UNCERTAINTY'?240:400
    const make = s=>({...empty,[key]:key==='UNCERTAINTY'?[s,'b','c']:s})
    for (const text of ['中'.repeat(limit),'🙂'.repeat(limit/2)]) {
      assert(validateOutput(make(text)).valid)
      assert(!validateOutput(make(text+'a')).valid)
    }
    assert(schema(make('🙂'.repeat(limit/2+1))))
  }
})
test('decomposition markers apply to every field',()=>{
  for (const s of ['Step 1: investigate','goal\n 2. solve','- do it','* propose']) {
    for (const patch of [{WHAT:s},{WHY:s},{UNCERTAINTY:[s]}]) assert(!validateOutput({...empty,...patch}).valid)
  }
})
test('CLI repeatability, invalid syntax, duplicate key and failure exit',()=>{
  for (const raw of [JSON.stringify(empty),'','{','{}','null','{}{}','json\n{}\n',
    '{"WHAT":1,"WH\\u0041T":null,"WHY":null,"UNCERTAINTY":[]}']) {
    const a = cli('validate-output',raw), b = cli('validate-output',raw)
    assert.equal(a.status,raw===JSON.stringify(empty)?0:1)
    assert.equal(a.stdout,b.stdout)
    assert.deepEqual(JSON.parse(a.stdout),validateRaw(raw))
    assert.equal(validateRaw(raw).errors.length,a.status)
  }
  assert.equal(cli('validate-output',Buffer.from([255])).status,1)
})
test('structurally valid output can contradict H9 and mention both languages',()=>{
  const wrong = {...empty, WHAT:'Python was rejected and TypeScript was chosen.'}
  assert(schema(wrong))
  assert(validateOutput(wrong).valid)
})
test('independent Preflight schema check on 14 CLI results and eight invalid mutations',()=>{
  const validate = compile('preflight')
  const prior = read('s02/requests.json')
  const outputs = {}
  for (const c of read('skill01/cases.json')) {
    const result = cli('preflight',JSON.stringify({prompt:c.prompt ?? prior[c.id]}))
    assert.equal(result.status,0)
    outputs[c.id] = JSON.parse(result.stdout)
    assert(validate(outputs[c.id]),c.id)
  }
  assert.equal(Object.keys(outputs).length,14)
  const r=outputs.F3, e=r.evidence[0], w=outputs.Q6.warnings[0]
  for(const patch of [{other:1},{evidence:[w]},{warnings:[e]},{evidence:[{...e,extra:0}]},
    {warnings:[{...w,start:-1}]},{warnings:[{}]},{evidence:[{...e,source:'unknown'}]},{evidence:[{...e,text:1}]}])
    assert(!validate({...r,...patch}))
})
