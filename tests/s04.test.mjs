import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { packet } from './s02/packets.mjs'

const text = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const read = path => JSON.parse(text(path))
const hash = str => createHash('sha256').update(str).digest('hex')
const count = s => s.split(/\s+/u).filter(w => /[\p{L}\p{N}]/u.test(w)).length
const run = read('s04/run.json')
const responses = read('s04/answers.json')
const baseline = read('s03/run.json')
const ordinary = read('s03/answers.json')
const { common, addition } = read('s02/protocol.json')
const report = text('../docs/research/s04-results.md')

function checkPair(i, input) {
  const prior = baseline.order[i]
  const current = run.order[i]
  assert.deepEqual([current.id, current.key], [prior.id, prior.key], 'wrong pairing')
  assert.equal(input.instruction, common + '\n' + addition, 'method changed')
  assert.equal(hash(input.user), prior.userSha256, 'request changed')
  assert.equal(current.userSha256, prior.userSha256)
  const full = input.instruction + '\n\n' + input.user
  assert.equal(hash(full), current.inputSha256)
  assert.equal(hash(full.replace('\n' + addition, '')), prior.inputSha256)
}

function checkRows(rows) {
  assert.equal(rows.length, 8, 'missing response')
  assert.deepEqual(rows.map(r => r.key), run.order.map(r => r.key), 'wrong order')
  assert.equal(new Set([...ordinary, ...rows].map(r => r.session)).size, 16, 'repeated session label')
  for (const r of rows) {
    assert.deepEqual([r.attempt, r.followUps, r.observedToolCalls, r.language], [1, 0, 0, 'English'])
    assert.equal(count(r.answer), r.words)
    assert.ok(r.words > 0 && r.words <= run.session.maxWords, 'word limit')
  }
}

test('S04 | run manifest and first responses remain unchanged', () => {
  assert.equal(hash(text('s04/run.json')), 'faa4ec2a4e24a68ffaacec35cd3b3a33bbcf8212620c4e1d008be6720456b3a4')
  assert.equal(hash(text('s04/answers.json')), '7cccf1ac1bebf8209ee735ca1c99650a2218d17e7d7cda633f44856e3f293472')
})

test('S04 | match the recorded settings, order and ordinary inputs except for the frozen addition', () => {
  assert.equal(run.condition, '666')
  assert.deepEqual(run.session, baseline.session)
  assert.equal(run.inputFormat, baseline.inputFormat)
  assert.equal(run.wordCount, baseline.wordCount)
  assert.equal(run.order.length, 8)
  run.order.forEach(({ key }, i) => checkPair(i, packet('666', key)))
})

test('S04 | one recorded first response per case within the agreed budget', () => checkRows(responses))

test('S04 | report panels reproduce the original user messages and first responses', () => {
  const panels = [...report.matchAll(/<details>\n([\s\S]*?)\n<\/details>/g)]
  assert.equal(panels.length, 8)
  assert.ok(report.includes('> ' + common + '\n> ' + addition + '\n'))
  for (const [i, r] of responses.entries()) {
    const panel = panels[i][1]
    assert.ok(panel.startsWith('<summary>' + run.order[i].id + ' · '))
    const request = packet('666', r.key).user
    assert.ok(panel.endsWith(' · ' + r.words + ' words</summary>\n\n**Request**\n\n> ' +
      request + '\n\n**First response**\n\n' + r.answer + '\n'))
  }
})

test('S04 | report length table agrees with both sets of answers', () => {
  const lines = report.split('\n')
  run.order.forEach(({ id }, i) => {
    const row = lines.find(line => line.startsWith('| ' + id + ' |'))
    assert.deepEqual(row.split('|').slice(3, 5).map(Number), [ordinary[i].words, responses[i].words])
  })
  const total = rows => rows.reduce((n, r) => n + count(r.answer), 0)
  const a = total(ordinary), b = total(responses)
  assert.ok(report.includes('**Total** | **' + a.toLocaleString('en-US') +
    '** | **' + b.toLocaleString('en-US') + '**'))
  assert.ok(report.includes((b - a) + ' words (' + (100 * (b - a) / a).toFixed(1) + '%)'))
})

test('S04 | reject missing method, input drift, repeated sessions and over-limit records', () => {
  const first = packet('666', run.order[0].key)
  assert.throws(() => checkPair(0, { ...first, instruction: common }), /method changed/)
  assert.throws(() => checkPair(0, { ...first, user: first.user + ' Extra.' }), /request changed/)
  assert.throws(() => checkRows(responses.slice(1)), /missing response/)
  const replaceFirst = change => [{ ...responses[0], ...change }, ...responses.slice(1)]
  assert.throws(() => checkRows(replaceFirst({ session: ordinary[0].session })), /repeated session label/)
  assert.throws(() => checkRows(replaceFirst({ words: 301, answer: 'x '.repeat(301) })), /word limit/)
})
