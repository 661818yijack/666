import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {design,events,hash,replay,writer} from './s045/recorder.mjs'

const base=dirname(fileURLToPath(import.meta.url))
const get=file=>readFileSync(join(base,file),'utf8')
const json=file=>JSON.parse(get(file))
const manifest=json('s045/manifest.json')
const root=dirname(base)
const source=(s,k)=>json(s+'/answers.json').find(a=>a.key===k).answer
const trial=events()
const cases=design.cases
const readings=json('s045/pilot/readings.json').cases
const attempts=trial.filter(x=>x.kind==='request')
const outcomes=trial.filter(x=>x.kind==='outcome')
const audits=['A','B'].map(reader=>json('s045/audit/'+reader+'.json'))

test('preserve the frozen plan, sources, pilot design, audit files and raw journals',()=>{
  const lock=json('s045/pilot/lock.json')
  assert.equal(hash(get('s045/pilot/lock.json')),'b615d7e7d5c47073a7db6b24396cd451117ce3170a00eab3928bd60c90e015b7')
  assert.equal(hash(get('s045/pilot/dispatch.jsonl')),'2bef2d7b744a999c4b9f13ee8ab2333558ec1b7f9521717ff2c526979a8afd44')
  assert.equal(hash(get('s045/pilot/outcomes.jsonl')),'fc8cae613b197d74852d3c50778c23b2736c462fdedb43f55058cae7dddf3df5')
  for(const [path,sha] of Object.entries({...manifest.sha256,...lock})){
    assert.equal(hash(readFileSync(join(root,path),'utf8')),sha,path)
  }
  const keys=json('s02/key.json')
  const packets=Object.values(manifest.packets)
  assert.equal(packets.length,16)
  for(const {key,id} of keys)for(const group of ['s03','s04']){
    const matches=packets.filter(p=>p.key===key && p.source===group)
    assert.equal(matches.length,1)
    assert.equal(matches[0].id,id)
    assert.equal(hash(source(group,key)),matches[0].answer)
    assert.equal(hash(json('s02/requests.json')[key]),matches[0].request)
  }
})

test('32 masked readings, source excerpts, connected lengths and first unsupported links',()=>{
  for (const [i,records] of audits.entries()){
    const order=records.map(x=>x.packet)
    assert.deepEqual(order,manifest.orders['AB'[i]])
    assert.equal(new Set(order).size,16)
    let paths=0, links=0
    for(const {packet,paths:rows} of records){
      const {source:s,key}=manifest.packets[packet]
      const text=source(s,key)
      const chars=Array.from(text)
      assert(rows.length>0)
      for(const p of rows){
        paths++
        assert.equal(p.connected,p.links.length)
        const gap=p.links.findIndex(l=>!l.supported)
        assert.equal(p.supported,gap===-1?p.connected:gap)
        assert(p.reason && p.end)
        for(const l of p.links){
          links++
          assert.equal(chars.slice(...l.span).join(''),l.quote)
          assert.equal(text.indexOf(l.quote),text.lastIndexOf(l.quote))
          assert(l.change && l.basis && ['F','R'].includes(l.direction))
          assert.equal(typeof l.supported,'boolean')
        }
      }
    }
    assert.deepEqual([paths,links],[[91,226],[95,257]][i])
  }
})

test('longest supported path agreement is descriptive and keeps overflows visible',()=>{
  const counts={s03:[0,0],s04:[0,0]}
  const expected=[[3,5,3,2],[4,2,6,6],[3,4,5,5],[4,4,8,8],[5,6,4,3],[3,3,3,2],[1,2,2,2],[0,0,0,0]]
  for (const [i,item] of json('s02/key.json').entries()){
    const row=[]
    for(const source of ['s03','s04']){
      const [tag]=Object.entries(manifest.packets).find(([,p])=>p.id===item.id && p.source===source)
      const pair=audits.map(r=>Math.max(...r.find(a=>a.packet===tag).paths.map(p=>p.supported)))
      row.push(...pair)
      if(pair[0]===pair[1]){
        counts[source][0]++
        if(item.label==='Explore')counts[source][1]++
      }
    }
    assert.deepEqual(row,expected[i],item.id)
  }
  assert.deepEqual(counts,{s03:[3,2],s04:[5,3]})
})
test('four replayable failed roots, four named predeclared branches unsent, zero child events',()=>{
  const {runs,pending}=replay(trial)
  assert.equal(pending.size,0)
  assert.equal(runs.size,4)
  assert.deepEqual(attempts.map(x=>x.case),cases.map(x=>x.id))
  assert.equal(outcomes.length,4)
  assert.equal(cases.reduce((n,c)=>n+c.cap,0),28)
  assert.equal(attempts.reduce((n,r)=>n+r.input.bytes,0),2457)
  assert.equal(outcomes.reduce((n,r)=>n+r.output.bytes,0),1175)
  assert.deepEqual(readings.map(x=>x.leaf),cases.map(x=>x.id))
  let planned=0
  for (const [i,c] of cases.entries()){
    const r=runs.get(c.id)
    const a=r.requests[0],o=r.finished[0]
    assert.equal(a.target,0)
    assert.equal(o.error,'Invalid output. root action')
    assert.equal(o.end,'FAILED')
    assert.equal(o.result,null)
    assert.equal(o.depth,0)
    assert.equal(o.to,a.from)
    assert.equal(r.declared,0)
    const review=readings[i]
    assert.equal(review.firstObstacle,o.reason)
    assert.deepEqual(review.predeclared.map(x=>x.branch),c.branches)
    for (const x of review.predeclared){
      assert(x.disposition==='unsent' && x.childId===null && x.reason)
      planned++
    }
    for (const who of ['A','B']){
      const v=review.readings[who]
      assert(v.observation && v.execution==='inconclusive' && v.firstUnsupportedLink===null)
      assert.equal(v.prefix,0)
      assert.equal(v.visibleControl,c.branches.length?null:'met')
    }
  }
  assert.equal(planned,4)
})

test('offline diagnosis only. Swapping the two leading fields exposes a false acceptance',t=>{
  // No worker or live event. Deliberately keep the meaningless result END.
  for(const [i,c] of cases.entries()){
    const dir=mkdtempSync(join(tmpdir(),'s045-copy-'))
    t.after(()=>rmSync(dir,{recursive:true,force:true}))
    const local=writer(dir,[c])
    const request=local.dispatch(c.id)
    assert.equal(request.input.sha256,attempts[i].input.sha256)
    const raw=outcomes.find(o=>o.attempt===request.attempt).output.text
    const fields=raw.split(' | ')
    assert.equal(fields.length,5)
    assert.equal(fields[0],'END')
    assert.equal(fields[1],['SPLIT','SPLIT','DIRECT','CLARIFY'][i])
    const synthetic=[fields[1],fields[0],...fields.slice(2)].join(' | ')
    const x=local.record(request.attempt,synthetic)
    assert.equal(x.error,null)
    assert.equal(x.end,fields[1])
    assert.equal(x.result,'END')
  }
})
