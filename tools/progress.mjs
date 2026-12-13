import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {appendFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

function plan(ids) {
  if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string' || !id) ||
      new Set(ids).size !== ids.length) throw Error('Expected unique attempt IDs')
  return new Map(ids.map(id => [id, 'notStarted']))
}

function transition(states, {event, id, status}) {
  const before = states.get(id)
  if (event === 'start' && before === 'notStarted') return 'noResult'
  if (event === 'result') {
    if (before === 'notStarted' && status === 'skipped') return status
    if (before === 'noResult' && ['valid','malformed','error'].includes(status)) return status
  }
  throw Error('Invalid progress event or attempt order')
}

// Use non-sensitive IDs only. One writer per file, including concurrent promises.
export function createProgress(ids, {
  file = resolve('.progress', randomUUID()+'.jsonl'),
  commit = execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim()
} = {}) {
  const states = plan(ids)
  if (!/^[a-f0-9]{40}$/.test(commit)) throw Error('Expected a full Git commit')
  const line = row => JSON.stringify({at:new Date().toISOString(), ...row})+'\n'
  mkdirSync(dirname(file), {recursive:true})
  writeFileSync(file, line({event:'plan',commit,ids}), {flag:'wx',mode:0o600})
  function record(row) {
    const next = transition(states, row)
    appendFileSync(file, line(row))
    states.set(row.id, next)
  }
  return {
    file,
    start: id => record({event:'start',id}),
    result: (id,status) => record({event:'result',id,status}),
    skip: id => record({event:'result',id,status:'skipped'})
  }
}

export function summarize(file) {
  const [header,...rows] = readFileSync(file,'utf8').trimEnd().split('\n').map(JSON.parse)
  if (header.event !== 'plan') throw Error('Missing progress plan')
  const states = plan(header.ids)
  for (const row of rows) states.set(row.id, transition(states,row))
  const summary = {commit:header.commit,finished:[],noResult:[],notStarted:[],skipped:[]}
  for (const [id,status] of states) {
    if (['noResult','notStarted','skipped'].includes(status)) summary[status].push(id)
    else summary.finished.push({id,status})
  }
  return summary
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(summarize(process.argv[2]),null,2))
