import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { packet } from './s02/packets.mjs'

const text = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const read = path => JSON.parse(text(path))
const sha = input => createHash('sha256').update(input).digest('hex')
const words = input => input.split(/\s+/u).filter(t => /[\p{L}\p{N}]/u.test(t)).length
const run = read('s03/run.json')
const answers = read('s03/answers.json')
const expected = read('s02/key.json')
const locked = read('s02/lock.json')
const common = read('s02/protocol.json').common
const report = text('../docs/research/s03-results.md')

function checkMessage(record, input) {
  assert.equal(input.instruction, common, 'unexpected instruction')
  assert.equal(sha(input.user), locked.users[record.key], 'user text drift')
  assert.equal(sha(input.user), record.userSha256)
  assert.equal(sha(input.instruction + '\n\n' + input.user), record.inputSha256)
}

function checkRecords(rows) {
  assert.equal(rows.length, 8, 'incomplete set')
  assert.deepEqual(rows.map(r => r.key), run.order.map(r => r.key), 'wrong case order')
  assert.equal(new Set(rows.map(r => r.session)).size, 8, 'session reuse')
  for (const row of rows) {
    assert.equal(row.attempt, 1, 'repeat attempt')
    assert.equal(row.followUps, 0)
    assert.equal(row.observedToolCalls, 0)
    assert.equal(row.language, 'English')
    assert.ok(row.answer.trim())
    assert.equal(words(row.answer), row.words, 'word count mismatch')
    assert.ok(row.words > 0 && row.words <= 300, 'word limit')
  }
}

test('S03 | pre-dispatch manifest and original response file are unchanged', () => {
  assert.equal(sha(text('s03/run.json')), '9a6c3a7bf77255670007d3dd1ca9705a44bb5e33b83003c560a42efac128ff76')
  assert.equal(sha(text('s03/answers.json')), '67f567541efae8bea50b30b558ccf98d8610209a95822474ff134b0c653e080d')
})

test('S03 | all ordinary inputs match the Stage 2 user hashes and full message hashes', () => {
  assert.equal(run.condition, 'ordinary')
  assert.equal(run.order.length, 8)
  assert.deepEqual(run.order.map(r => [r.id, r.key]), expected.map(r => [r.id, r.key]))
  for (const r of run.order) checkMessage(r, packet('ordinary', r.key))
})

test('S03 | first responses cover eight distinct sessions within the word budget', () => {
  checkRecords(answers)
})

test('S03 | every report panel pairs the original request and response', () => {
  const panels = [...report.matchAll(/<details>\n([\s\S]*?)\n<\/details>/g)]
  assert.equal(panels.length, 8)
  assert.ok(report.includes('> ' + common + '\n'))
  for (const [i, entry] of run.order.entries()) {
    const { user } = packet('ordinary', entry.key)
    const { answer, words: count } = answers[i]
    const panel = panels[i][1]
    assert.ok(panel.startsWith('<summary>' + entry.id + ' · '))
    assert.ok(panel.endsWith(' · ' + count + ' words</summary>\n\n**Request**\n\n> ' + user +
      '\n\n**First response**\n\n' + answer + '\n'))
    const row = report.split('\n').find(line => line.startsWith('| ' + entry.id + ' |'))
    assert.equal(Number(row.split('|')[3]), count)
  }
  const total = answers.reduce((n, r) => n + r.words, 0)
  assert.ok(report.includes('**' + total.toLocaleString('en-US') + ' words**, averaging **' +
    total / answers.length + '**'))
})

test('S03 | reject method or user text leakage into an ordinary input', () => {
  const first = run.order[0]
  const input = packet('ordinary', first.key)
  assert.throws(() => checkMessage(first, { ...input, instruction: common + ' Extra.' }), /unexpected instruction/)
  assert.throws(() => checkMessage(first, { ...input, user: input.user + ' Extra.' }), /user text drift/)
})

test('S03 | reject missing, repeated, over-budget and miscounted records', () => {
  assert.throws(() => checkRecords(answers.slice(1)), /incomplete set/)
  for (const [change, failure] of [
    [{ session: answers[1].session }, /session reuse/],
    [{ attempt: 2 }, /repeat attempt/],
    [{ answer: 'x '.repeat(301), words: 301 }, /word limit/],
    [{ words: 0 }, /word count mismatch/]
  ]) {
    assert.throws(() => checkRecords([{ ...answers[0], ...change }, ...answers.slice(1)]), failure)
  }
})
