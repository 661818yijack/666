import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { packet } from './s02/packets.mjs'

const raw = name => readFileSync(new URL('./s02/' + name, import.meta.url))
const read = name => JSON.parse(raw(name))
const hash = text => createHash('sha256').update(text).digest('hex')
const lock = read('lock.json')
const data = { users: read('requests.json'), key: read('key.json'), rules: read('protocol.json') }
const ids = ['S074','EXP-001','EXP-003','EXP-004','EXP-006','S290','S289','S019']
const keys = ['G4','L8','J7','D5','V2','H9','F3','Q6']
const labels = [...Array(6).fill('Explore'), 'Direct', 'Clarify']

function checkPair(users) {
  const open = 'The choice between Python and TypeScript is open.'
  const settled = 'We have chosen TypeScript for this release.'
  assert.equal(users.H9.split(open).length, 2, 'missing open decision')
  assert.equal(users.H9.replace(open, settled), users.F3, 'language pair changed')
}

function checkInputs({ users, key, rules }) {
  assert.deepEqual(Object.keys(users).sort(), [...keys].sort(), 'cohort mismatch')
  assert.deepEqual(key.map(x => x.id), ids, 'wrong case ID')
  assert.deepEqual(key.map(x => x.key), keys, 'wrong mapping')
  assert.deepEqual(key.map(x => x.label), labels, 'wrong label')
  assert.equal(new Set(Object.values(users)).size, 8, 'duplicate message')
  for (const { task, success, failure } of key) {
    for (const text of [task, success, failure]) assert.ok(text.trim())
  }
  checkPair(users)
  for (const k of keys) {
    const text = users[k]
    assert.equal(typeof text, 'string', 'unexpected field')
    assert.ok(text.trim(), 'empty request')
    assert.doesNotMatch(text, /\b(666|EXP-\d+|S\d{3}|Explore|Direct|Clarify|Ambiguous|rubric|expected label)\b/i, 'label in text')
    assert.equal(hash(text), lock.users[k], 'user text drift')
    const ordinary = packet('ordinary', k, users, rules)
    const method = packet('666', k, users, rules)
    assert.deepEqual(ordinary, { instruction: rules.common, user: text })
    assert.deepEqual(method, { instruction: rules.common + '\n' + rules.addition, user: text })
    assert.deepEqual(Buffer.from(ordinary.user), Buffer.from(method.user))
  }
}

function checkReaders({ users, rules }) {
  assert.equal(rules.assignments.length, 4)
  const seen = new Map(keys.map(k => [k, 0]))
  for (const group of rules.assignments) {
    assert.equal(group.length, 4)
    assert.equal(new Set(group).size, 4, 'repeated request')
    assert.equal(group.filter(k => k === 'F3' || k === 'H9').length, 1, 'pair exposure')
    for (const k of group) seen.set(k, seen.get(k) + 1)
  }
  for (const n of seen.values()) assert.equal(n, 2, 'unequal coverage')
  for (const [i, order] of rules.assignments.entries()) {
    const submitted = packet('reader', i + 1, users, rules)
    assert.equal(submitted, [rules.readerInstruction, ...order.map(k => k + ' ' + users[k])].join('\n'))
    assert.equal(hash(submitted), lock.readers[i], 'submission drift')
  }
}

test('S02 | frozen plan, requests, grading key, instructions and packet builder', () => {
  assert.equal(hash(raw('lock.json')), '1452e3dd9e257c0ba2631649d285a188bcf25c39c95331cb4c964a531da7e4fd')
  for (const [file, expected] of Object.entries(lock.files)) assert.equal(hash(raw(file)), expected, file)
})
test('S02 | eight distinct cases and equal user bytes across both methods', () => checkInputs(data))
test('S02 | four masked packets, two readers per request, one language case each', () => checkReaders(data))

// Mutate disposable copies. Each failure must come from the expected check.
for (const [name, change, expected] of [
  ['missing case', d => { delete d.users.J7 }, /cohort mismatch/],
  ['leaked field', d => { d.users.G4 = { user: d.users.G4, label: 'Explore' } }, /unexpected field/],
  ['embedded label', d => { d.users.Q6 += ' Expected label: Clarify' }, /label in text/],
  ['swapped IDs', d => { [d.key[1].id, d.key[2].id] = [d.key[2].id, d.key[1].id] }, /wrong case ID/],
  ['shared text drift', d => { d.users.D5 += ' Additional constraint.' }, /user text drift/],
  ['broken language pair', d => { d.users.F3 += ' A new condition.' }, /language pair changed/],
  ['pair exposure', d => { d.rules.assignments[0][0] = 'F3' }, /pair exposure/],
  ['unequal reader coverage', d => { d.rules.assignments[0][0] = 'L8' }, /unequal coverage/]
]) {
  test('S02 | reject ' + name, () => {
    const copy = structuredClone(data)
    change(copy)
    assert.throws(() => { checkInputs(copy); checkReaders(copy) }, expected)
  })
}

// Added after collection. This checks record integrity, coverage and labels.
// Interpreting the reasons is a separate review documented in the report.
test('S02 | recorded first readings match all 16 assigned slots and labels', () => {
  assert.equal(hash(raw('readings.json')), '9b99d8c73655454abfcc866bcabf46567393f604a229d85f39f643704a0b0901')
  const readings = read('readings.json')
  assert.deepEqual(readings.map(r => r.reader), [1, 2, 3, 4])
  for (const { reader, observations } of readings) {
    assert.deepEqual(observations.map(r => r.key), data.rules.assignments[reader - 1])
    for (const observation of observations) {
      assert.equal(observation.label, data.key.find(row => row.key === observation.key).label)
      assert.ok(observation.reason.trim())
    }
  }
})
