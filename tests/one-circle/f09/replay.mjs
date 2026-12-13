import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {collect,score,passes,verify} from './score.mjs'
import {parseRun,run} from '../../../harness/one-circle/run.mjs'
import {cases,fixture} from '../h01-score.mjs'
const json=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
const base='9b89f10bda7cdb91f920620499f093d79290a44e'
const locked='a41f63099929e499bc053cf8782760b81426345b'
const expected={
  ordinary:base,baseline:base,sealed:base,
  local:'4941859b1c670ee993fbd133f1557460a9ea663c',source:'0928221c662d36664489fa7b31d8b2836d3ef440',state:'e5488c7615829eb72e7e2878d4b0ab754fda977a',
  'final-ordinary':base,'final-baseline':base,'final-local':locked,
  'dev-judge':locked,'final-judge':locked,
  'stop-ordinary':base,'stop-baseline':base,'stop-local':'6371e839096b197089f722cd6b14f3a85b7fbf0a'
}
export function replay(){
  const attempts=new Set()
  for(const [name,sha] of Object.entries(expected)){
    const rows=verify(name)
    const stop=name.startsWith('stop-')
    const inputs=stop?cases.filter(r=>r[0]==='missing'):
      name.endsWith('-judge')?json(name.split('-')[0]+'.blind.json'):
      name.startsWith('final-')||name==='sealed'?json('final.json'):cases
    assert.equal(rows.length,inputs.length)
    for(const [index,r] of rows.entries()){
      assert.equal(r.commit,sha)
      assert.ok(!attempts.has(r.id))
      attempts.add(r.id)
      assert.ok(r.id.endsWith('-'+index))
      assert.match(r.promptHash,/^[0-9a-f]{64}$/)
      assert.equal(r.key,inputs[index].key??inputs[index][0])
      if(name.endsWith('-judge'))continue
      assert.equal(r.status,'valid')
      run({...fixture(inputs[index]),step2:r.step2})
      const raw=parseRun(r.raw)
      if(name==='sealed'&&r.key==='maps'){
        assert.equal(raw.inputId,r.step2.inputId)
        assert.equal(r.step2.scenarios.length,3)
      }else assert.deepEqual(raw,r.step2)
    }
  }
  const results={attempts:attempts.size}
  for(const [split,files] of [['dev','ordinary baseline local source state'],['final','final-ordinary final-baseline final-local']]){
    const data=collect(split,files.split(' '))
    assert.deepEqual(data.blind,json(split+'.blind.json'))
    const grades=json(split+'.grades.json')
    const votes=verify(split+'-judge')
    const totals=score(data,grades,votes)
    const [a,b]=Object.values(totals)
    const acceptance=Object.fromEntries(Object.entries(totals).slice(3).map(([k,t])=>[k,passes(t,a,b)]))
    const disagreements=votes.filter(v=>v.status!=='valid'||+(/^yes\b/i.test(v.raw))!==grades[v.key][0]).map(v=>v.key)
    results[split]={totals,acceptance,disagreements,map:data.map}
  }
  return results
}
if(process.argv[1]===import.meta.filename)console.log(JSON.stringify(replay(),null,2))
