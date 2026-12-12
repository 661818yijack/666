import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { preflight, validate } from '../../plugin/skills/666-first-principles/scripts/preflight.mjs';

const load = name => JSON.parse(readFileSync(new URL('../../tests/' + name, import.meta.url)));
const prior = load('s02/requests.json');
const inputs = load('skill01/cases.json').map(c => ({ prompt: c.prompt ?? prior[c.id] }));
const binary = process.argv[2] ?? fileURLToPath(new URL(
  './target/debug/preflight' + (process.platform === 'win32' ? '.exe' : ''), import.meta.url));
for (const prompt of [
  '', 'We need a checker if funding arrives.', 'Make this message less harsh.',
  'We have not chosen Rust.', 'We have chosen Go?', 'We have chosen Go if approved.',
  'We have chosen Go. That decision was reversed.', 'We have chosen Go. We have chosen Rust.',
  'We previously chose Python. We have now chosen Go.', '“We have chosen Rust.”',
  'We need an XML validator. Our current choice is Rust.',
  'The choice between Rust and Go remains open.', 'We can afford 3 reviews per day.',
  '🙂。不要改变截止日期。不要改变截止日期。', '🤔\r\n  Sounds good, go ahead with that.',
  'A full investigation takes 12 hours.', 'THE MODEL INCLUDED CANCELLED ORDERS IN THE SALES TOTAL.',
  'The sales guide excludes cancelled orders.', 'We can afford ٣ reviews per day.',
  'We need a JSON parser. We have chosen Go. Give me the language.',
]) inputs.push({prompt});
for (const context of [
  'Proposal: run the tests.', 'Proposal: run the tests. Proposal: update the parser.',
  'The parser passed tests.', '🙂。不要改变截止日期。', 'We have chosen Python.',
]) inputs.push({ prompt: prior.Q6, context });

for (const input of inputs) {
  const run = () => execFileSync(binary, [], {input: JSON.stringify(input), encoding:'utf8'});
  const raw = run();
  assert.equal(run(), raw);
  const output = validate(JSON.parse(raw), input);
  assert.deepEqual(output, preflight(input), JSON.stringify(input));
}
console.log(inputs.length + ' paired inputs passed equality, repeatability and source validation');
