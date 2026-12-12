import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { design, events, hash, partition, replay, writer } from './s045/recorder.mjs'

const [open, reverse, direct, clarify] = design.cases
const split = 'SPLIT | Compare both cases | target=unknown | Given scenarios | Determine who supplies the target'
const supplied = 'MORE | Prefill the target | target=project | Assume project supplies it | How many fields need typing?'
const missing = 'BLOCKED | NONE | NONE | Assume no project target | Ask the operator for the missing target'
const resolved = 'RESOLVED | No target to type | typed=0 | Prefilled target | Review the target before submitting'

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 's045-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  return dir
}

function fixture(t, cases = [open]) {
  const dir = temp(t)
  let time = Date.UTC(2026, 11, 12)
  const w = writer(dir, cases, () => new Date(time).toISOString())
  function call(line, c = cases[0], error = null, delay = 0) {
    const req = w.dispatch(c.id)
    time += delay
    return w.record(req.attempt, line, error)
  }
  const rows = () => events(dir)
  const check = () => replay(rows(), true, cases)
  return {w, call, rows, check}
}

function tree(t) {
  const f = fixture(t)
  for (const line of [split, supplied, missing, resolved]) f.call(line)
  f.check()
  return f.rows()
}

function corrupt(rows, edit, pattern) {
  const copy = structuredClone(rows)
  edit(copy)
  assert.throws(() => replay(copy, true, [open]), pattern)
}

test('S04.5 | siblings inherit the parent independently, including when one is blocked', t => {
  const rows = tree(t)
  const [, root, left, a, right, b, next, c] = rows
  assert.deepEqual(left.before, root.after)
  assert.deepEqual(right.before, root.after)
  assert.deepEqual(a.changes, [{key: 'target', old: 'unknown', value: 'project'}])
  assert.equal(b.result, null)
  assert.equal(b.depth, 0)
  assert.deepEqual(b.after, root.after)
  assert.deepEqual(next.before, a.after)
  assert.deepEqual(c.changes, [{key: 'typed', old: null, value: '0'}])
  // Even a self-consistent hash must not make a sibling or stale state admissible.
  for (const [i, state] of [[4, a.after], [6, root.after]]) {
    corrupt(rows, r => Object.assign(r[i], {before: state, from: hash(state)}), /parent/)
  }
  corrupt(rows, r => { r[3].changes[0].old = '0' }, /outcome/)
  corrupt(rows, r => { r[3].changes[0].value = 'operator' }, /outcome/)
  corrupt(rows, r => Object.assign(r[5], {after: a.after, to: a.to}), /outcome/)
  corrupt(rows, r => { r[5].reason = '' }, /outcome/)
  corrupt(rows, r => { r[0].input.text += ' extra' }, /input/)
  corrupt(rows, r => { r[1].output.bytes++ }, /outcome/)
})

test('S04.5 | reconcile roots, attempts, children and outcomes even with intact numbering', t => {
  const rows = tree(t)
  assert.throws(() => replay([], true, [open]), /missing root/)
  corrupt(rows, r => r.pop(), /without outcome/)
  corrupt(rows, r => r.splice(-2), /undisposed child/)
  corrupt(rows, r => r.push({...r.at(-1), seq: r.length + 1}), /duplicate outcome/)
  corrupt(rows, r => { r[1].attempt = 'unregistered' }, /orphan/)
  corrupt(rows, r => r[1].children.pop(), /children/)
  corrupt(rows, r => r[1].children.push(r[1].children[0]), /children/)
  corrupt(rows, r => { r[4].node = r[2].node }, /parent/)
  corrupt(rows, r => { r[4].attempt = r[2].attempt }, /sequence/)
  corrupt(rows, r => { r[3].seq++ }, /sequence/)
  corrupt(rows, r => { r[3].at = new Date(0).toISOString() }, /time/)
})

test('S04.5 | reject wrong parents, cycles, skipped levels and cross-case references', t => {
  const rows = tree(t)
  for (const patch of [
    {parent: rows[4].node}, {parent: rows[6].node}, {target: 3},
    {direction: 'R'}, {stage: 2}, {prior: rows[2].attempt}
  ]) corrupt(rows, r => Object.assign(r[6], patch), /parent/)
  corrupt(rows, r => { r[1].children[0].id = r[0].node }, /children/)
  const f = fixture(t, [open, reverse])
  f.call(split)
  f.call(split, reverse)
  f.w.dispatch(open.id)
  const partial = f.rows()
  assert.equal(replay(partial, false, [open, reverse]).pending.size, 1)
  partial.at(-1).parent = reverse.id
  assert.throws(() => replay(partial, false, [open, reverse]), /parent/)
})

test('S04.5 | failed registration prevents sending and pending work prevents a second call', t => {
  const unavailable = writer(join(temp(t), 'absent'), [open])
  const sent = []
  const send = w => sent.push(w.dispatch(open.id).input.text)
  assert.throws(() => send(unavailable), {code: 'ENOENT'})
  assert.equal(sent.length, 0)
  const f = fixture(t)
  f.call(split)
  send(f.w)
  assert.throws(() => send(f.w), /one outstanding/)
  assert.equal(sent.length, 1)
  assert.equal(f.rows().length, 3)
})

test('S04.5 | failed attempts are charged, retain their evidence and cannot add depth', t => {
  for (const [line, reason, error, delay] of [
    ['', /Empty reply/],
    ['bad format', /Invalid output/],
    ['BLOCKED | NONE | NONE | unknown | ', /Invalid output/],
    ['LIMIT | Too early | x=1 | guess | continue', /premature limit/],
    ['', /Transport: disconnected/, 'Transport: disconnected'],
    [resolved, /Time limit exceeded/, null, design.timeoutSeconds * 1000 + 1]
  ]) {
    const f = fixture(t, [{...open, cap: 2}])
    f.call(split)
    assert.throws(() => f.w.skip(open.id), /unsent reason/)
    const failure = f.call(line, undefined, error, delay)
    assert.equal(failure.end, 'FAILED')
    assert.match(failure.reason, reason)
    assert.equal(failure.output.text, line)
    assert.equal(failure.depth, 0)
    assert.deepEqual(failure.children, [])
    assert.throws(() => f.w.dispatch(open.id), /budget/)
    const skip = f.w.skip(open.id)
    assert.equal(skip.node, open.id + '.2')
    assert.equal(f.check().runs.get(open.id).skips.length, 1)
    const rows = f.rows()
    assert.throws(() => replay(rows, true, [open]), /unsent reason/)
    // A retry disguised as the pending sibling is neither a new child nor a deeper link.
    const retry = {...rows[2], seq: skip.seq, at: skip.at, attempt: open.id + '@3', prior: rows[2].attempt}
    assert.throws(() => replay([...rows.slice(0, -1), retry], false, [open]), /parent/)
  }
})

test('S04.5 | cap scope and width separately, retain overflow and exclude a seventh link', t => {
  const items = Array.from({length: 7}, (_, i) => 'option ' + i)
  const state = {path: ['question'], data: {}}
  for (const [field, kind, pattern] of [['elements', 'element', /scope/], ['branches', 'alternative', /width/]]) {
    assert.throws(() => replay([], false, [{...open, [field]: items}]), pattern)
    const {active, later} = partition(items, open.id, state, 0, kind)
    assert.deepEqual(active, items.slice(0, 6))
    assert.deepEqual(later, [{origin: open.id, from: hash(state), stage: 2, level: 0, kind, item: items[6]}])
  }
  const f = fixture(t, [{...open, branches: [open.branches[0]]}])
  f.call(split)
  for (let n = 1; n <= 6; n++) f.call((n === 6 ? 'LIMIT' : 'MORE') + ' | step ' + n + ' | n=' + n + ' | assumed | Next: inspect state')
  const rows = f.rows()
  const last = rows.at(-1)
  assert.deepEqual(last.children, [])
  assert.deepEqual(last.later, [{origin: rows.at(-2).node, from: last.to, stage: 2, level: 0, kind: 'alternative', item: "Next: inspect state"}])
  f.check()
  assert.throws(() => f.w.dispatch(open.id), /empty queue/)
  rows.push({...rows.at(-2), seq: rows.length + 1, target: 7})
  assert.throws(() => replay(rows, true, [{...open, branches: [open.branches[0]]}]), /overflow/)
})

test('S04.5 | a direct answer and a necessary clarification can both end at level zero', t => {
  const f = fixture(t, [direct, clarify])
  f.call('DIRECT | Set up a TypeScript CSV parser test | language=TypeScript | Already chosen | Start with one known fixture')
  f.call('CLARIFY | Which proposal did you approve? | proposal=unknown | No referent | Need the proposal before acting', clarify)
  const {runs} = f.check()
  for (const [c, expected] of [[direct, 'DIRECT'], [clarify, 'CLARIFY']]) {
    const run = runs.get(c.id)
    assert.equal(run.finished[0].end, expected)
    assert.equal(run.finished[0].depth, 0)
    assert.equal(run.declared, 0)
  }
})
