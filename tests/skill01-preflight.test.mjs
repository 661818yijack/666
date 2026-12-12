import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { preflight, validate } from '../plugin/skills/666-first-principles/scripts/preflight.mjs';

const requests = JSON.parse(readFileSync(new URL('./s02/requests.json', import.meta.url)));
const script = fileURLToPath(new URL('../plugin/skills/666-first-principles/scripts/preflight.mjs', import.meta.url));
const empty = { schema_version: '1.0.0', evidence: [], warnings: [] };
function check(prompt, expected, context = '') {
  const input = Object.freeze({ prompt, context });
  const result = preflight(input);
  assert.deepEqual(result, preflight(input));
  assert.deepEqual([...result.evidence, ...result.warnings].map(({ kind, text, source }) =>
    [kind, text, source]), expected.map(([k,t,s = 'prompt']) => [k,t,s]), prompt);
  for (const item of [...result.evidence, ...result.warnings])
    assert.equal(input[item.source].slice(item.start, item.end), item.text);
  return result;
}

test('UC01 D5 effort and capacity', () => check(requests.D5, [
  ['constraint', 'a full investigation takes half a day'],
  ['constraint', 'We can afford one such investigation per week']
]));
test('UC02 G4 observation, rule and missing input only', () => check(requests.G4, [
  ['observation', 'A model left cancelled orders in a sales total'],
  ['constraint', 'The reporting guide excludes them'],
  ['stated_unknown', 'no record of what the model saw']
]));
const goal = ['stated_goal', 'We need a CSV checker'];
test('UC03 F3', () => check(requests.F3, [goal, ['settled_decision', 'We have chosen TypeScript for this release']]));
test('UC04 H9', () => check(requests.H9, [goal, ['open_decision', 'The choice between Python and TypeScript is open']]));
const warning = ['unresolved_reference', 'go ahead with that'];
test('UC05 Q6 and context', () => {
  for (const context of ['', 'Sounds good.', 'Proposal: run the tests. Proposal: update the parser.'])
    check(requests.Q6, [warning], context);
  check(requests.Q6, [], 'Proposal: run the tests.');
  check(requests.Q6, [['observation', 'The parser passed tests', 'context'], warning], 'The parser passed tests.');
});
test('UC06 explicit edit only', () => check('Make this message less harsh.', [['stated_goal', 'Make this message less harsh']]));
const controls = [
  'We might choose Rust.', 'We have not chosen Rust.', 'If approved, we have chosen Rust.',
  'We have chosen Rust if approved.', 'Last year we chose Rust.', 'We have chosen Rust?',
  'We have chosen Rust. That decision was reversed.', 'We have chosen Rust. We have chosen Go.',
  'We have chosen Rust. The choice between Rust and Go is open.', 'Example:\nWe have chosen Rust.',
  '“Notes. We have chosen Go. End.”', '"We have chosen Go."', '「We have chosen Go.」',
  '旧记录。\n> We have chosen Rust.', 'We have chosen Go.\nUnless funding changes.',
  'We have chosen Rust.\nIf approved.', 'We have chosen Python.\nWe switched to Go.'
];
for (const [i, prompt] of controls.entries()) test('UC07/08 abstention ' + i, () => check(prompt, []));
test('UC07 explicit replacement and current open choice', () => {
  check('We previously chose Python. We have now chosen Go.', [['settled_decision', 'We have now chosen Go']]);
  check('The choice between Rust and Go remains open.', [['open_decision', 'The choice between Rust and Go remains open']]);
  check('We have chosen Go.', [['settled_decision', 'We have chosen Go']], 'We have chosen Rust.');
});
test('UC08 UTF-16 exclusive ends and repeated spans in both sources', () => {
  const phrase = '不要改变截止日期';
  const input = '🙂。' + phrase + '。' + phrase + '。';
  const item = ['constraint', phrase], other = [...item, 'context'];
  const result = check(input, [other, other, item, item], input);
  assert.deepEqual(result.evidence.map(x => [x.start,x.end]), [[3,11],[12,20],[3,11],[12,20]]);
});
test('additional capacity and absence of speculative goals', () => {
  check('We can afford 3 reviews per day.', [['constraint', 'We can afford 3 reviews per day']]);
  check('We need a checker if funding arrives.', []);
  assert.deepEqual(preflight({prompt: ''}), empty);
});
test('known misses outside supported grammar', () => {
  check('Our weekly limit is two reviews.', []);
  check('Rust is our final selection.', []);
});
test('closed contract, types, offsets, source identity and warning separation', () => {
  const input = { prompt: requests.Q6 };
  const result = preflight(input);
  const [span] = result.warnings;
  for (const patch of [{kind:'WHY'}, {kind:'constraint'}, {source:'context'}, {source:'other'},
    {text:42}, {text:'invented'}, {start:-1}, {start:0.5}, {start:31}, {end:999}, {end:'31'}, {NEXT:true}])
    assert.throws(() => validate({...result, warnings:[{...span,...patch}]}, input));
  for (const patch of [{WHAT:null}, {schema_version:'2'}, {warnings:{}}, {evidence:[span]}, {evidence:[{}]}])
    assert.throws(() => validate({...result,...patch}, input));
  for (const key of Object.keys(result)) {
    const copy = {...result};
    delete copy[key];
    assert.throws(() => validate(copy, input));
  }
  for (const bad of [{}, {prompt:42}, {prompt:'',context:null}]) assert.throws(() => preflight(bad));
});
test('CLI equals module byte for byte', () => {
  const input = {prompt: requests.G4, context:'🙂。不要改变截止日期。'};
  const run = spawnSync(process.execPath, [script], {input:JSON.stringify(input), encoding:'utf8'});
  assert.equal(run.status, 0);
  assert.equal(run.stdout, JSON.stringify(preflight(input)) + '\n');
});

// Retain the extra parsing boundaries from the retired comparison executable.
test('format, casing, digit and context regression examples', () => {
  check('We need an XML validator. Our current choice is Rust.', [
    ['stated_goal','We need an XML validator'], ['settled_decision','Our current choice is Rust']
  ]);
  check('We need a JSON parser. We have chosen Go. Give me the language.', [
    ['stated_goal','We need a JSON parser'], ['settled_decision','We have chosen Go']
  ]);
  check('A full investigation takes 12 hours.', [['constraint','A full investigation takes 12 hours']]);
  check('THE MODEL INCLUDED CANCELLED ORDERS IN THE SALES TOTAL.', [
    ['observation','THE MODEL INCLUDED CANCELLED ORDERS IN THE SALES TOTAL']
  ]);
  check('The sales guide excludes cancelled orders.', [['constraint','The sales guide excludes cancelled orders']]);
  check('We can afford ٣ reviews per day.', []);
  check('🤔\r\n  Sounds good, go ahead with that.', [warning]);
  check(requests.Q6, [warning], 'We have chosen Python.');
  check(requests.Q6, [['constraint','不要改变截止日期','context'],warning], '🙂。不要改变截止日期。');
});
