// Read-only reconstruction. Never call the controller's resolve, run or write.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { digest, sha, parse, pack, source, root, prompt, validate, norm, fold } from './engine.mjs'

export function replay(dir) {
  const read = name => new TextDecoder('utf8',{fatal:true,ignoreBOM:true}).decode(readFileSync(join(dir,name)))
  const data = parse(read('input.json'))
  const {schema:version,adapter} = data.meta
  assert.deepEqual(data.meta,source(adapter,version))
  assert.deepEqual(data.root,root(data.meta))
  const term = parse(read('terminal.json')), count = term.calls
  assert(Number.isInteger(count) && count>=1 && count<=12)
  const files = new Set(readdirSync(dir)), expected = new Set(['input.json','terminal.json'])
  const prefix = n => String(n).padStart(2,'0')+'.'
  for (let n=1;n<=count;n++) {
    for (const suffix of ['request','raw','json']) expected.add(prefix(n)+suffix)
    if (files.has(prefix(n)+'error')) expected.add(prefix(n)+'error')
  }
  assert.deepEqual(files,expected,'record set')
  const states = [data.root], history = []
  let previous = sha(data), actions=0, outcomes=0, invalid=0, tries=0, error=null, stopped=false
  for (let n=1;n<=count;n++) {
    const key = prefix(n), msg = read(key+'request'), raw = read(key+'raw')
    const ev = parse(read(key+'json')), parent = states.at(-1)
    const level = states.length
    assert(level<=6 && ++tries<=3)
    assert.deepEqual([ev.n,ev.attempt,ev.state],[n,tries,parent.id])
    assert.equal(msg,prompt(data.meta,states,error))
    assert.deepEqual([ev.previous,ev.raw,ev.prompt],[previous,digest(raw),digest(msg)])
    previous = sha(ev)
    error = ev.error ?? null
    assert.equal(typeof ev.valid,'boolean')
    if (!ev.valid) {
      assert(error && !('transition' in ev || 'stop' in ev))
      invalid++
      continue
    }
    assert(!error && !files.has(key+'error'))
    const r = parse(raw)
    validate('response',r,version,level)
    if (r.stop) {
      assert.equal(n,count)
      assert.deepEqual(ev.proposal,r)
      assert.deepEqual(ev.stop,r.stop)
      assert.deepEqual(term.detail,r.stop)
      assert.equal(term.status,'stopped')
      stopped=true
      break
    }
    const t = ev.transition
    validate('transition',t,version)
    assert.deepEqual([t.parent,t.when,t.assumption],[parent.id,r.when,r.assumption])
    const aa = r.actions.sort((x,y)=>Buffer.compare(Buffer.from(norm(x.action)),Buffer.from(norm(y.action))))
    assert.equal(new Set(aa.map(x=>fold(x.action))).size,aa.length)
    aa.forEach((x,j)=>x.id=parent.id+'.a'+(j+1))
    const a = [...aa].sort((x,y)=>y.bp-x.bp)[0]
    assert(aa.every(x=>Number.isInteger(x.bp)) && a.bp>0 && r.target===a.action)
    assert.deepEqual(t.actions,aa)
    assert.equal(t.selectedAction,a.id)
    const priority = version==='v1' ? ['Average','Best','Worst'] : level<=3 ?
      ['Average','Good','Bad'] : ['Average','Best','Worst','Good','Bad']
    const oo = r.outcomes
    assert.deepEqual(oo.map(o=>o.category).sort(),[...priority].sort())
    assert.equal(oo.reduce((sum,x)=>sum+x.bp,0),10000)
    for (const x of oo) x.id=a.id+'.'+x.category
    const winner = [...oo].sort((x,y)=>y.bp-x.bp || priority.indexOf(x.category)-priority.indexOf(y.category))[0]
    assert.deepEqual(t.outcomes,oo)
    assert.equal(t.selectedOutcome,winner.id)
    const child = {id:'s'+level,level,parent:parent.id,parentHash:sha(parent),phase:winner.phase,
      scenario:winner.change,incoming:{action:a.id,outcome:winner.id},
      assumptions:[...parent.assumptions,r.assumption],hypothetical:true}
    assert.deepEqual(t.child,child)
    assert(!states.some(s=>fold(s.scenario)===fold(child.scenario)))
    history.push([child.id,a.id,a.bp,winner.category,winner.bp])
    states.push(child)
    actions += aa.length
    outcomes += oo.length
    tries=0
  }
  const last=states.at(-1)
  assert.deepEqual([term.last,term.level,term.chain,term.phase,term.progress,term.sequenceReached],
    [last.id,states.length-1,previous,last.phase,states.length>1,last.phase==='Use Cases'])
  if (term.status==='complete') assert(states.length===7 && term.code==='depth_limit')
  else if (term.status==='failed') assert(tries===3 || count===12)
  else assert(term.status==='stopped' && stopped)
  return {states:states.length,calls:count,invalid,actions,outcomes,history,status:term.status,terminalHash:sha(term)}
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) console.log(pack(replay(process.argv[2])))
