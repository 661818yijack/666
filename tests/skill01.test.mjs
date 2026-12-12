import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const load = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const cases = load('tests/skill01/cases.json');
const responses = load('tests/skill01/responses.json');
const prior = load('tests/s02/requests.json');
const keys = ['UNCERTAINTY', 'WHAT', 'WHY'];
const byId = new Map(responses.map(({ id, ...answer }) => [id, answer]));

function validate(answer) {
  assert.equal(typeof answer, 'object');
  assert.ok(answer && !Array.isArray(answer));
  assert.deepEqual(Object.keys(answer).sort(), keys, 'exactly WHAT, WHY and UNCERTAINTY');
  for (const field of ['WHAT', 'WHY']) {
    const value = answer[field];
    assert.ok(value === null || (typeof value === 'string' && value.trim().length > 0 && value.length <= 400), field);
  }
  assert.ok(Array.isArray(answer.UNCERTAINTY));
  assert.ok(answer.UNCERTAINTY.length <= 3);
  for (const value of answer.UNCERTAINTY) {
    assert.ok(typeof value === 'string' && value.trim() && value.length <= 240);
  }
  // Detect obvious decomposition; this is NOT a semantic proof of no advice.
  for (const value of [answer.WHAT, answer.WHY, ...answer.UNCERTAINTY]) {
    if (value !== null) assert.doesNotMatch(value, /(?:^|\n)\s*(?:step\s*\d+|\d+\.\s+|[-*]\s+)/i);
  }
}

test('source cases still point to unchanged S02 inputs', () => {
  const ids = cases.map(x => x.id);
  assert.equal(ids.length, 14);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of cases) {
    assert.ok(c.source === 'independent' || c.source === 'tests/s02/requests.json');
    if (c.source === 'independent') assert.ok(c.prompt?.trim());
    else {
      assert.equal(typeof prior[c.id], 'string');
      assert.ok(!('prompt' in c), 'do not duplicate S02 text');
    }
  }
  assert.deepEqual(cases.filter(x => x.source !== 'independent').map(x => x.id).sort(), Object.keys(prior).sort());
});

test('one complete output per case', () => {
  assert.equal(responses.length, cases.length);
  assert.equal(new Set(responses.map(x => x.id)).size, responses.length);
  assert.deepEqual([...byId.keys()].sort(), cases.map(x => x.id).sort());
});

for (const c of cases) test(c.id + ': output contract', () => validate(byId.get(c.id)));

function checkAnchors(id, answer) {
  if (id === 'Q6') {
    assert.equal(answer.WHAT, null, 'unknown approval referent');
    assert.equal(answer.WHY, null, 'unknown approval reason');
    assert.ok(answer.UNCERTAINTY.length);
  }
  if (id === 'F3') {
    assert.match(answer.WHAT, /TypeScript/);
    assert.doesNotMatch(answer.WHAT, /choose (?:between )?Python or TypeScript/i);
  }
  if (id === 'H9') {
    assert.match(answer.WHAT, /Python/);
    assert.match(answer.WHAT, /TypeScript/);
  }
  if (id === 'D5') assert.match(answer.WHAT, /investigat/i);
  if (id === 'G4') {
    assert.match(answer.WHAT, /(?:lack|miss)/i);
    assert.match(answer.WHAT, /apply/i);
  }
  if (id === 'N2' || id === 'N4') assert.equal(answer.WHY, null);
  if (id === 'N4') {
    assert.match(answer.WHAT, /Chinese/);
    assert.match(answer.WHAT, /deadline/);
  }
  if (id === 'N6') assert.match(answer.WHAT, /language choice fixed/);
}

test('limited high-signal anchor checks (not intent scoring)', () => {
  for (const {id} of cases) checkAnchors(id, byId.get(id));
});

test('negative fixtures distinguish shape from known semantic pitfalls', () => {
  assert.throws(() => validate({ WHAT: 'Do the task', WHY: null, UNCERTAINTY: [], NEXT_ACTION: 'Implement now' }));
  assert.throws(() => validate({ WHAT: 'Do the task', WHY: '', UNCERTAINTY: [] }));
  assert.throws(() => validate({ WHAT: 'Do the task', WHY: null, UNCERTAINTY: 'unknown' }));
  assert.throws(() => validate({ WHAT: 'Step 1: investigate\nStep 2: fix', WHY: null, UNCERTAINTY: [] }));
  // All four mistakes below pass structural validation; targeted anchors catch them.
  const bad = {
    Q6: { WHAT: 'Approve the proposal', WHY: 'The user accepted it', UNCERTAINTY: [] },
    F3: { WHAT: 'Choose Python or TypeScript', WHY: 'The team needs a language', UNCERTAINTY: [] },
    N2: { WHAT: 'Soften a message', WHY: 'Avoid offending a colleague', UNCERTAINTY: ['Message missing'] },
    G4: { WHAT: 'Replace the weak model', WHY: 'The model cannot apply rules', UNCERTAINTY: [] }
  };
  for (const [id, answer] of Object.entries(bad)) {
    validate(answer);
    assert.throws(() => checkAnchors(id, answer), id + ' pitfall must be caught by anchored checks');
  }
});
