import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync,readdirSync,cpSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {generate} from './onebranch/make_schema.mjs'
import {run,resolve,source,root,parse,pack,prompt,write,validate} from './onebranch/engine.mjs'
import {replay} from './onebranch/replay.mjs'

const base=join(import.meta.dirname,'onebranch')
const read=p=>readFileSync(p,'utf8')
function temp(t) {
  const d=mkdtempSync(join(tmpdir(),'666-'))
  t.after(()=>rmSync(d,{recursive:true,force:true}))
  return d
}
const initial=(v='v1')=>[root(source('test',v))]
const stop=code=>({code,reason:'why',support:'input',remaining:'unknown',resume:'ask'})
function sample(i=0,v='v1') {
  const labels=v==='v1'?['Best','Average','Worst']:i<=3?['Good','Average','Bad']:['Best','Good','Average','Bad','Worst']
  const weights=v==='v1'?[4500,4500,1000]:i<=3?[4000,4000,2000]:Array(5).fill(2000)
  const estimate=bp=>({bp,why:'fixture',uncertainty:'fixture'})
  return {when:'checkpoint',assumption:'p'+i,target:'a',
    actions:['b','a'].map(action=>({action,...estimate(6000)})),
    outcomes:labels.map((category,j)=>({category,change:category+i,phase:'Vision',...estimate(weights[j])}))}
}
const reply=(d,z)=>run(d,{reply:pack(z)})
function complete(d,v='v1') {
  const first=run(d,{version:v})
  for(let i=1;i<=6;i++) reply(d,sample(i,v))
  return first
}
for(const [v,folder,summary] of [['v1','run','replay.json'],['v2','depth-run','depth-replay.json']]) {
  test(v+' schema, archive, resume and fresh reconstruction',t=>{
    assert.equal(JSON.stringify(generate(v),null,2)+'\n',read(join(base,v+'.schema.json')))
    const src=join(base,folder),copy=temp(t),fresh=temp(t)
    cpSync(src,copy,{recursive:true})
    assert.equal(pack(replay(copy))+'\n',read(join(base,summary)))
    assert.equal(run(copy),read(join(src,'terminal.json')))
    run(fresh,{version:v})
    for(let n=1;n<=6;n++) run(fresh,{reply:read(join(src,'0'+n+'.raw'))})
    assert.deepEqual(readdirSync(fresh),readdirSync(src))
    for(const name of readdirSync(src)) assert.equal(read(join(fresh,name)),read(join(src,name)))
  })
}
test('boundary',t=>{
  const d=temp(t)
  assert.equal(complete(d),prompt(source('Work Mode chat JSON bridge'),initial()))
  assert.equal(replay(d).states,7)
  assert.equal(replay(d).history[0][3],'Average')
  assert.equal(readdirSync(d).filter(f=>f.endsWith('.request')).length,6)
  assert.throws(()=>run(d,{reply:'extra'}),/extra reply/)
  run(d)
})
test('pending recovery and immutable commits',t=>{
  const d=temp(t)
  run(d)
  assert.match(run(d),/PENDING/)
  const path=join(d,'01.raw')
  write(path,pack(sample()))
  run(d)
  assert(existsSync(join(d,'02.request')))
  assert.throws(()=>write(path,'overwrite'),/EEXIST/)
  writeFileSync(join(d,'01.json'),'{}')
  assert.throws(()=>run(d),/commit mismatch/)
})
test('three invalid attempts',t=>{
  const d=temp(t)
  run(d)
  for(let i=0;i<3;i++) run(d,{reply:''})
  assert.equal(replay(d).invalid,3)
  assert.equal(replay(d).status,'failed')
})
test('12 call budget',t=>{
  const d=temp(t)
  run(d)
  for(let i=0;i<4;i++) {
    run(d,{reply:''})
    run(d,{reply:''})
    reply(d,sample(i))
  }
  assert.equal(replay(d).calls,12)
  assert.equal(replay(d).status,'failed')
})
test('typed stops',t=>{
  const d=temp(t)
  for(const code of ['goal_reached','missing_evidence','no_feasible_action','insufficient_basis','blocked','repeated_state']) {
    const s=initial(), raw=pack({stop:stop(code)})
    if(code==='goal_reached') {
      assert.throws(()=>resolve(s,raw),/premature/)
      s[0].phase='Use Cases'
    }
    assert.equal(resolve(s,raw).stop.code,code)
  }
  run(d)
  reply(d,{stop:stop('repeated_state')})
  assert.equal(replay(d).status,'stopped')
})
test('unknown estimates require insufficient basis',()=>{
  const x=sample()
  x.actions[0].bp=null
  assert.throws(()=>resolve(initial(),pack(x)),/unknown/)
  delete x.target
  delete x.outcomes
  x.stop=stop('insufficient_basis')
  assert(resolve(initial(),pack(x)).stop)
})
test('optional cost',()=>{
  const x=sample()
  Object.assign(x.actions[0],{cost:'time',bp:0})
  assert(resolve(initial(),pack(x)).transition)
})
test('command adapter records repeated-state failures',t=>{
  const d=temp(t)
  run(d,{adapter:'command',command:[process.execPath,'-e','console.log('+JSON.stringify(pack(sample()))+')']})
  assert.equal(replay(d).invalid,3)
})
test('CLI new default, reply and nonzero command',t=>{
  const d=temp(t),cli=join(base,'engine.mjs')
  assert.match(execFileSync(process.execPath,[cli,'next',d],{encoding:'utf8'}),/child level 1/)
  execFileSync(process.execPath,[cli,'reply',d],{input:pack(sample(1,'v2'))})
  assert(existsSync(join(d,'02.request')))
  const auto=temp(t)
  execFileSync(process.execPath,[cli,'auto',auto,process.execPath,'-e','process.exit(9)'])
  assert.equal(read(join(auto,'01.error')),'exit 9')
  assert.equal(replay(auto).invalid,3)
})
test('empty and duplicate JSON',t=>{
  assert.throws(()=>replay(temp(t)),/ENOENT/)
  for(const raw of ['{"a":0,"a":1}','[{"a":0,"\\u0061":2}]']) assert.throws(()=>parse(raw),/duplicate JSON/)
  assert.throws(()=>parse('{"bp":1.0}'))
})
test('repair prompt',t=>{
  const d=temp(t)
  run(d)
  run(d,{reply:'bad'})
  reply(d,sample())
  assert(existsSync(join(d,'03.request')))
})
test('replay corruption',t=>{
  const d=temp(t)
  complete(d)
  for(const file of ['01.raw','01.request','02.json','terminal.json']) {
    const p=join(d,file), original=read(p)
    writeFileSync(p,original+'x')
    assert.throws(()=>replay(d))
    writeFileSync(p,original)
  }
  write(join(d,'07.json'),'{}')
  assert.throws(()=>replay(d),/record set/)
})
test('absent commit',t=>{
  const d=temp(t)
  complete(d)
  rmSync(join(d,'03.json'))
  assert.throws(()=>replay(d),/record set/)
})
test('order',()=>{
  const x=sample(),y=structuredClone(x)
  y.actions.reverse()
  assert.deepEqual(resolve(initial(),pack(x)),resolve(initial(),pack(y)))
})
test('non-average',()=>{
  for(const [values,c] of [[[7000,2000,1000],'Best'],[[1000,2000,7000],'Worst']]) {
    const x=sample()
    x.outcomes.forEach((o,i)=>o.bp=values[i])
    assert(resolve(initial(),pack(x)).transition.selectedOutcome.endsWith('.'+c))
  }
})
for(const [name,mutate,reason=/response/] of [
  ['empty',x=>x.actions=[]],['seven',x=>x.actions=Array(4).fill(x.actions).flat()],
  ['dup',x=>x.actions[0].action=' A ',/duplicate/],['missing',x=>delete x.when,/required/],
  ['why',x=>x.actions[0].why=' '],['minus',x=>x.actions[0].bp=-1],['high',x=>x.actions[0].bp=10001],
  ['optional',x=>x.actions[0].cost=42],['immutable',x=>x.level=2],['target',x=>x.target='b',/target/],
  ['unknown category',x=>x.outcomes[0].category='Good'],['duplicate category',x=>x.outcomes[0].category='Worst',/categories/],
  ['mass',x=>x.outcomes[0].bp=4499,/total/],['jump',x=>x.outcomes[0].phase='Use Cases',/phase/],
  ['cycle',x=>x.outcomes[1].change=source('test').request,/cycle/],['stop',x=>x.stop={}],
  ['Unicode duplicate',x=>{x.actions[0].action='Straße';x.actions[1].action='STRASSE'},/duplicate/]
]) test('reject '+name,()=>{
  const x=sample()
  mutate(x)
  assert.throws(()=>resolve(initial(),pack(x)),reason)
})
for(const field of ['parent','id','level','incoming','scenario']) test('tamper '+field,t=>{
  const d=temp(t)
  run(d)
  reply(d,sample())
  const p=join(d,'01.json'),event=parse(read(p))
  event.transition.child[field]='wrong'
  writeFileSync(p,pack(event))
  assert.throws(()=>run(d),/commit mismatch/)
})
const v2=i=>sample(i,'v2')
const step=(s,x)=>resolve(s,pack(x),'v2').transition
function prefix(level) {
  const s=initial('v2')
  for(let i=1;i<level;i++) s.push(step(s,v2(i)).child)
  return s
}
test('v2 ties',()=>{
  const s=prefix(1)
  for(let i=1;i<=6;i++) {
    const x=v2(i)
    x.outcomes.reverse()
    const tr=step(s,x)
    assert(tr.selectedOutcome.endsWith('.Average'))
    s.push(tr.child)
  }
})
test('v2 late priority',()=>{
  for(const [c,weights] of [['Worst',[0,4000,0,2000,4000]],['Good',[0,5000,0,5000,0]],['Bad',[0,0,0,10000,0]]]) {
    const x=v2(4)
    x.outcomes.forEach((o,i)=>o.bp=weights[i])
    assert(step(prefix(4),x).selectedOutcome.endsWith('.'+c))
  }
})
test('v2 offline',t=>{
  const d=temp(t)
  complete(d,'v2')
  assert.equal(replay(d).outcomes,24)
  assert.throws(()=>run(d,{version:'v1'}),/source drift/)
})
for(const level of [1,3,4,6]) for(const kind of ['valid','missing','duplicate','wrong','opposite','mass']) {
  test('L'+level+' '+kind,()=>{
    const s=prefix(level),x=v2(kind==='opposite'?(level<=3?4:1):level),oo=x.outcomes
    if(kind==='valid') {
      const msg=prompt(source('test','v2'),s)
      assert(msg.includes('child level '+level+' '))
      for(const label of ['Worst=','Best=']) assert.equal(msg.includes(label),level>=4)
      const tr=step(s,x)
      assert.equal(tr.child.level,level)
      tr.child.level=level<=3?4:3
      assert.throws(()=>validate('transition',tr,'v2'))
      return
    }
    if(kind==='missing') oo.pop()
    if(kind==='duplicate') oo[0].category=oo[1].category
    if(kind==='wrong') oo[0].category=level<=3?'Best':'Poor'
    if(kind==='mass') oo[0].bp--
    else assert.throws(()=>validate('response',x,'v2',level))
    assert.throws(()=>step(s,x))
  })
}
