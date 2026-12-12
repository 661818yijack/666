import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {explore} from './research/explore.mjs'

const file = new URL('research/direction-review.json', import.meta.url)
const {batch, sequential} = JSON.parse(readFileSync(file))
const reviewFrom = rows => options => rows.filter(r => options.some(x => x.id === r.id))
const effect = ({id}) => ({id, relation: 'effect', basis: 'fixture rule'})
const link = (parent, candidate, id = candidate) => ({id, parent, candidate, mode: 'F'})

// Independent of the saved classifications. Reverse search checks the same forward dependency.
function orders({parent, candidate, mode}) {
  const i = batch.states.indexOf(mode === 'F' ? parent : candidate)
  if (i < 0 || i >= 6 || batch.states[i+1] !== (mode === 'F' ? candidate : parent)) return false
  const rules = [
    omit => omit ? [null, null] : ['active', 'cancelled'],
    rows => rows.map(x => x ?? 'active'),
    rows => rows.flatMap((s,i) => s === 'active' ? [i] : []),
    ids => ids.reduce((sum,id) => sum + [100,30][id], 0),
    total => total > 120,
    alert => alert ? 'held' : 'released'
  ]
  return Object.values(batch.counterfactual).every(s =>
    JSON.stringify(rules[i](s[i])) === JSON.stringify(s[i+1]))
}

for (const reader of ['A','B']) test('all 24 proposals with saved reviewer ' + reader, async () => {
  const opts = {review: reviewFrom(batch.responses[reader]), verify: orders}
  const visits = []
  for (const [mode, root, chain] of [['F',batch.states[0],batch.forward], ['R',batch.states[6],batch.reverse]]) {
    const rows = await explore(root, mode, batch.cases, opts)
    const steps = rows.filter(x => x.action === 'advance')
    assert.deepEqual(steps.map(x => x.id), chain)
    assert.deepEqual(steps.map(x => x.depth), [1,2,3,4,5,6])
    visits.push(...rows)
  }
  for (const x of batch.cases.filter(x => !batch.states.includes(x.parent)))
    visits.push(...await explore(x.parent, x.mode, [x], opts))
  const actions = {advance:'advance', hold:'hold', opposite:'attach', attach:'attach',
    duplicate:'attach', reparent:'attach', 'new-objective':'attach'}
  const actual = visits.filter(r => r.id)
  assert.equal(actual.length,24)
  assert.deepEqual(Object.fromEntries(actual.map(r => [r.id,r.action])),
    Object.fromEntries(batch.routing.map(r => [r.id,actions[r.route]])))
  assert.deepEqual(['advance','attach','hold'].map(k => actual.filter(r => r.action === k).length), [12,10,2])
})

test('cost walk stops at three even with a false effect at step four', async () => {
  const states = ['jobs=18','gross=72','net=62','review=true','approvalWithinHour=true']
  const links = sequential.records.map(({response},i) => link(states[i],states[i+1],response.id))
  const facts = {'jobs=18':'gross='+18*4,'gross=72':'net='+(72-10),'net=62':'review='+(62>60)}
  const verify = x => facts[x.parent] === x.candidate
  for (const review of [reviewFrom(sequential.records.map(x => x.response)), xs => xs.map(effect)]) {
    const rows = await explore(states[0],'F',links,{review,verify})
    assert.deepEqual(rows.map(x => x.depth),[1,2,3,3])
    assert.equal(rows.at(-1).state,'review=true')
    assert.equal(rows.at(-1).action,'hold')
  }
})

test('a single batch handles out-of-order, missing, duplicate and placeholder records locally', async () => {
  let calls = 0
  const links = ['a','b','c','d'].map(x => link('root',x))
  const review = rows => {
    calls++
    const [a,b,c,d] = rows.map(effect)
    return [d, b, {...a,basis:'END'}, b]
  }
  const log = await explore('root','F',links,{review,verify:x => x.candidate === 'd'})
  assert.equal(calls,1)
  assert.deepEqual(log.filter(x => x.id).map(x => x.reason),
    ['invalid review','invalid review','invalid review','fixture rule'])
  assert.equal(log.find(x => x.id === 'd').state,'d')
})

test('cycle, duplicate, width and depth limits never add a seventh link', async () => {
  const opts = {review:xs => xs.map(effect),verify:x => x.parent !== x.candidate}
  const links = Array.from({length:7},(_,i) => link(String(i),String(i+1)))
  const deep = await explore('0','F',links,opts)
  assert.equal(deep.at(-1).reason,'defer to linked stage')
  assert.equal(deep.at(-1).depth,6)
  const wide = await explore('0','F',links.map(x=>({...x,parent:'0'})),opts)
  assert.equal(wide.filter(x=>x.action==='advance').length,6)
  assert.equal(wide.find(x=>x.id==='7').reason,'defer to linked stage')
  const loop = await explore('A','F',[link('A','B'),link('A','B','other'),link('B','A')],opts)
  assert.deepEqual(loop.map(r=>r.action),['advance','attach','attach'])
})

test('budget and failures retain their reason without changing state',async () => {
  const options = {review:xs=>xs.map(effect),verify:x=>x.parent==='A'}
  for(const [patch,reason] of [
    [{budget:0},'budget exhausted'],[{review:async()=>{throw Error()}},'review failed'],
    [{verify:()=>{throw Error()}},'rule failed'],[{verify:()=> 'yes'},'rule did not confirm the change']
  ]){
    const [row] = await explore('A','F',[link('A','B')],{...options,...patch})
    assert.deepEqual([row.state,row.action,row.reason],['A','hold',reason])
  }
})
