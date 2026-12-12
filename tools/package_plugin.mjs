import { readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { zipSync } from 'fflate'

const skill = 'skills/666-first-principles/'
const allowlist = ['plugin.json',skill+'SKILL.md',skill+'schemas/preflight.schema.json',
  skill+'scripts/preflight.mjs',skill+'schemas/output.schema.json',skill+'scripts/validate-output.mjs']

export function build(root, output) {
  const entries = {}
  for (const name of allowlist) {
    const path = join(realpathSync(root),name)
    if (realpathSync(path)!==path || !statSync(path).isFile()) throw Error('Expected regular file '+name)
    entries[name] = readFileSync(path)
  }
  // ZIP stores local calendar components. Fix them independently of time zone.
  const bytes = zipSync(entries,{level:0,mtime:new Date(2000,0,1)})
  writeFileSync(output,bytes,{flag:'wx'})
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if (process.argv.length!==3) throw Error('Usage: node tools/package_plugin.mjs NEW_OUTPUT.zip')
  build(join(import.meta.dirname,'../plugin'),process.argv[2])
}
