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
const files = ['plugin.json', skill + '/SKILL.md', schema, script];
const python = process.platform === 'win32' ? 'python' : 'python3';

test('portable ZIP is reproducible, isolated and executable after extraction', t => {
  const dir = mkdtempSync(join(tmpdir(), '666-package-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(existsSync(join(root, 'plugin.json')), false);
  assert.equal(existsSync(join(root, skill)), false);
  const builder = 'tools/package_plugin.py';
  cpSync(join(root, builder), join(dir, builder));
  cpSync(join(root, 'plugin'), join(dir, 'plugin'), {recursive: true});
  const build = name => execFileSync(python, [builder, name], {cwd: dir, stdio: 'pipe'});
  build('first.zip');
  writeFileSync(join(dir, 'plugin', skill, 'private.txt'), 'exclude this');
  build('second.zip');
  assert.deepEqual(readFileSync(join(dir, 'first.zip')), readFileSync(join(dir, 'second.zip')));
  const names = execFileSync(python, ['-c', [
    'import json, zipfile',
    'with zipfile.ZipFile("first.zip") as z:',
    '    print(json.dumps(z.namelist()))',
  ].join('\n')], {cwd: dir, encoding: 'utf8'});
  assert.deepEqual(JSON.parse(names), files);
  execFileSync(python, ['-m', 'zipfile', '-e', 'first.zip', 'out'], {cwd: dir});
  const out = join(dir, 'out');
  for (const path of files) {
    assert.deepEqual(readFileSync(join(out, path)), readFileSync(join(root, 'plugin', path)));
  }
  assert.equal(JSON.parse(readFileSync(join(out, 'plugin.json'))).name, 'six-six-six');
  assert.match(readFileSync(join(out, skill, 'SKILL.md'), 'utf8'), /^name: 666-first-principles$/m);
  rmSync(join(dir, 'plugin', schema));
  assert.throws(() => build('missing.zip'), /FileNotFoundError/);
  assert.equal(existsSync(join(dir, 'missing.zip')), false);
  const input = JSON.stringify({prompt: 'We have chosen Rust.'});
  const result = execFileSync(process.execPath, [script], {cwd: out, input, encoding: 'utf8'});
  assert.deepEqual(JSON.parse(result), {schema_version:'1.0.0', warnings:[], evidence:[
    {kind:'settled_decision', source:'prompt', text:'We have chosen Rust', start:0, end:19}
  ]});
});
