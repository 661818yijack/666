import { build as packagePlugin } from '../tools/package_plugin.mjs';
import { unzipSync } from 'fflate';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const skill = 'skills/666-first-principles';
const script = skill + '/scripts/preflight.mjs';
const schema = skill + '/schemas/preflight.schema.json';
const validator = skill + '/scripts/validate-output.mjs';
const files = ['plugin.json', skill + '/SKILL.md', schema, script, skill + '/schemas/output.schema.json', validator];

test('portable ZIP is reproducible, isolated and executable after extraction', t => {
  const dir = mkdtempSync(join(tmpdir(), '666-package-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(existsSync(join(root, 'plugin.json')), false);
  assert.equal(existsSync(join(root, skill)), false);
  cpSync(join(root, 'plugin'), join(dir, 'plugin'), {recursive: true});
  const build = name => packagePlugin(join(dir,'plugin'),join(dir,name));
  build('first.zip');
  writeFileSync(join(dir, 'plugin', skill, 'private.txt'), 'exclude this');
  build('second.zip');
  assert.deepEqual(readFileSync(join(dir, 'first.zip')), readFileSync(join(dir, 'second.zip')));
  const entries = unzipSync(readFileSync(join(dir,'first.zip')));
  assert.deepEqual(Object.keys(entries), files);
  assert.throws(() => build('first.zip'), /EEXIST/);
  const out = join(dir,'out');
  for (const name of files) {
    mkdirSync(dirname(join(out,name)), {recursive:true});
    writeFileSync(join(out,name),entries[name]);
  }
  for (const path of files) {
    assert.deepEqual(readFileSync(join(out, path)), readFileSync(join(root, 'plugin', path)));
  }
  assert.equal(JSON.parse(readFileSync(join(out, 'plugin.json'))).name, 'six-six-six');
  assert.match(readFileSync(join(out, skill, 'SKILL.md'), 'utf8'), /^name: 666-first-principles$/m);
  rmSync(join(dir, 'plugin', schema));
  assert.throws(() => build('missing.zip'), /ENOENT/);
  assert.equal(existsSync(join(dir, 'missing.zip')), false);
  const input = JSON.stringify({prompt: 'We have chosen Rust.'});
  const result = execFileSync(process.execPath, [script], {cwd: out, input, encoding: 'utf8'});
  assert.deepEqual(JSON.parse(result), {schema_version:'1.0.0', warnings:[], evidence:[
    {kind:'settled_decision', source:'prompt', text:'We have chosen Rust', start:0, end:19}
  ]});
  const check = input => execFileSync(process.execPath,[validator],{cwd:out,input,stdio:'pipe'});
  assert.deepEqual(JSON.parse(check('{"WHAT":null,"WHY":null,"UNCERTAINTY":[]}')), {valid:true,errors:[]});
  assert.throws(() => check(result), e => e.status === 1 && JSON.parse(e.stdout).valid === false);
});
