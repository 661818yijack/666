import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

for(const [file,expected] of [['s047/crosscheck.mjs',/50 retained revisions/],['w01/verify.mjs',/36 monthly records/]]) {
  test('Independent scoring '+file,()=>{
    const output=execFileSync(process.execPath,[join(import.meta.dirname,file)],{encoding:'utf8'})
    assert.match(output,expected)
  })
}
