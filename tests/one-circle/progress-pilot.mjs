// Offline interruption probe. The parent retrieves the file after the child dies.
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {createProgress,summarize} from '../../tools/progress.mjs'

if (process.argv[2]==='child') {
  const ids=['first','second','third']
  const progress=createProgress(ids,{file:process.argv[3]})
  async function stub(id) {
    if (id==='second') process.kill(process.pid,'SIGKILL')
    return 'YES'
  }
  for (const id of ids) {
    progress.start(id)
    const reply=await stub(id)
    progress.result(id,reply==='YES'?'valid':'malformed')
  }
} else {
  const file=resolve('.progress',randomUUID()+'.jsonl')
  const child=spawnSync(process.execPath,[process.argv[1],'child',file],{stdio:'inherit'})
  assert.equal(child.signal,'SIGKILL')
  const {commit,...states}=summarize(file)
  assert.deepEqual(states,{
    finished:[{id:'first',status:'valid'}],noResult:['second'],notStarted:['third'],skipped:[]
  })
  console.error(file,states)
  process.stdout.write(readFileSync(file))
}
