import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, linkSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'
import Ajv from 'ajv/dist/2020.js'
import { caseFold } from 'unicode-case-folding'

const phases = ['Vision','Requirements','Use Cases']
const order = ['Average','Best','Worst']
const bridge = 'Work Mode chat JSON bridge'
const check = (ok, reason) => { if (!ok) throw Error(reason) }
export const digest = s => createHash('sha256').update(s).digest('hex')
export const pack = x => JSON.stringify(x, (_,v) =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k,v[k]])) : v)
export const sha = x => digest(pack(x))
export const norm = s => s.normalize('NFC').split(/[\p{White_Space}\x1c-\x1f]+/u).filter(Boolean).join(' ')
export const fold = s => caseFold(norm(s))
const bytes = s => Buffer.from(norm(s))
const decode = b => new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b)
const read = path => decode(readFileSync(path))

// JSON.parse silently keeps the last repeated key. Check decoded keys per object,
// including escaped spellings, after the parser has checked the syntax.
export function parse(raw) {
  check(raw.trim(),'empty response')
  const result = JSON.parse(raw,(key,value,context) => {
    if (typeof value === 'number') {
      check(Number.isFinite(value),'invalid number')
      if (key === 'bp') check(/^-?\d+$/.test(context.source),'integer basis points required')
    }
    return value
  })
  const stack = []
  for (const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    if (token === '{') stack.push(new Set())
    else if (token === '}') stack.pop()
    else if (token.endsWith(':')) {
      const name = JSON.parse(token.slice(0,-1))
      check(!stack.at(-1).has(name),'duplicate JSON key')
      stack.at(-1).add(name)
    }
  }
  return result
}
const load = name => parse(read(new URL(name,import.meta.url)))
const schemas = {v1:load('v1.schema.json'),v2:load('v2.schema.json')}
const ajv = new Ajv({strict:false,ownProperties:true})
for (const [v,schema] of Object.entries(schemas)) ajv.addSchema(schema,v)
export function validate(type, value, version='v1', level) {
  if (version === 'v2' && type === 'response') {
    check(Number.isInteger(level) && level>=1 && level<=6,'invalid child level')
    type = level<=3 ? 'early' : 'late'
  }
  const test = ajv.getSchema(version+'#/$defs/'+type)
  check(test,'unknown schema')
  if (!test(value)) throw Error(type+' '+ajv.errorsText(test.errors))
}
export function source(adapter, schema='v1') {
  check(['v1','v2'].includes(schema),'unknown schema')
  const request = load('../s02/requests.json').V2
  const matches = load('../s02/key.json').filter(x=>x.key==='V2')
  check(matches.length===1 && matches[0].id==='EXP-006','case')
  return {
    run:'EXP-006-forward-1',revision:'d50200e71c7ddc342e9ab84cce03f821fa4ecdf1',
    case:'EXP-006',key:'V2',request,requestHash:digest(request),sequence:phases,
    direction:'forward',decision:'open',schema,schemaHash:sha(schemas[schema]),
    basis:'subjective',evidence:['V2 request only'],adapter,
    policy:schema+' max positive bp, normalized UTF-8 action ascending, '+
      (schema==='v1' ? 'Average Best Worst' : 'L1-3 Average Good Bad, L4-6 Average Best Worst Good Bad')
  }
}
export function root(meta) {
  return {id:'s0',level:0,parent:null,parentHash:null,scenario:meta.request,phase:'Vision',
    incoming:null,assumptions:[],hypothetical:false}
}
const instruction = "Explore only this state in one hypothetical workshop. Human decides. Fixed order Vision then Requirements then Use Cases. Do not invent story contents or observations. Stay in phase or advance one when ready. Requirements needs a provisional audience, intended outcome and risks. Use Cases needs draft requirements. Participants may take overlapping next actions. Estimate each subjectively in integer bp (10000=100%), without normalization. Pick highest positive, ties first normalized UTF8 text. Give outcomes ONLY for that target. At the same checkpoint Best=ready, Average=can proceed provisionally, Worst=blocked. Conditional bp total 10000. Each change must state the resulting situation and why. Give uncertainty and what could change each estimate. Return JSON only:\n{\"when\":\"shared horizon\",\"assumption\":\"new premise\",\"actions\":[{\"action\":\"...\",\"bp\":1,\"why\":\"...\",\"uncertainty\":\"...\"}],\"target\":\"exact chosen action\",\"outcomes\":[{\"category\":\"Best\",\"phase\":\"Vision\",\"change\":\"...\",\"bp\":1,\"why\":\"...\",\"uncertainty\":\"...\"}]}\nUse 1-6 distinct actions and all three outcome categories. No other fields except optional action cost. If unsupported return {\"stop\":{\"code\":\"missing_evidence\",\"reason\":\"...\",\"support\":\"...\",\"remaining\":\"...\",\"resume\":\"...\"}} or use goal_reached, no_feasible_action, insufficient_basis, blocked or repeated_state. Unknown actions may supply null bp with actions, when, assumption and insufficient_basis stop instead of target and outcomes."
export function prompt(meta,states,repair=null) {
  const state = states.at(-1)
  const context = {request:meta.request,state,parent:states.at(-2)?.scenario ?? null,
    priorChanges:states.slice(1,-2).map(x=>x.scenario),repair}
  let text = instruction
  if (meta.schema==='v2') {
    const level = state.level+1
    check(level>=1 && level<=6,'invalid child level')
    const labels = level<=3 ? 'Good=ready, Average=provisional, Bad=blocked'
      : 'Best=fully ready, Good=ready with minor caveats, Average=provisional, Bad=blocked pending repair, Worst=blocked with no evident recovery'
    text = text.replace('Best=ready, Average=can proceed provisionally, Worst=blocked',
      'for child level '+level+' use exactly once each: '+labels)
      .replace('all three outcome categories','all listed outcome categories')
      .replace('"category":"Best"','"category":"Good"')
  }
  return pack(context)+'\n'+text
}

export function resolve(states,raw,version='v1') {
  const s = states.at(-1), level = s.level+1
  check(level<=6,'depth limit')
  const r = parse(raw)
  validate('response',r,version,level)
  const priority = version==='v1' ? order : level<=3 ? ['Average','Good','Bad'] : [...order,'Good','Bad']
  const actions = [...(r.actions ?? [])].sort((a,b)=>bytes(a.action).compare(bytes(b.action)))
  check(new Set(actions.map(a=>fold(a.action))).size===actions.length,'duplicate action')
  if (r.stop) {
    const {code} = r.stop
    check(code!=='goal_reached' || s.phase===phases.at(-1),'premature goal')
    if (actions.length) check(code==='insufficient_basis' &&
      (actions.some(a=>a.bp===null) || actions.every(a=>!a.bp)),'unsupported stop')
    return {stop:r.stop,proposal:r}
  }
  check(actions.every(a=>Number.isInteger(a.bp)),'unknown action requires stop')
  actions.forEach((a,i)=>a.id=s.id+'.a'+(i+1))
  const action = actions.reduce((a,b)=>b.bp>a.bp ? b : a)
  check(action.bp>0 && action.action===r.target,'wrong target or zero support')
  const {outcomes,when,assumption} = r
  check(priority.every(c=>outcomes.some(o=>o.category===c)),'outcome categories')
  check(new Set(outcomes.map(o=>fold(o.change))).size===priority.length,'duplicate change')
  check(outcomes.reduce((n,o)=>n+o.bp,0)===10000,'outcome total')
  for (const o of outcomes) {
    o.id = action.id+'.'+o.category
    const gap = phases.indexOf(o.phase)-phases.indexOf(s.phase)
    check(gap===0 || (gap===1 && !['Bad','Worst'].includes(o.category)),'phase jump')
  }
  const best = outcomes.reduce((a,b)=> b.bp>a.bp ||
    (b.bp===a.bp && priority.indexOf(b.category)<priority.indexOf(a.category)) ? b : a)
  check(!states.some(x=>fold(x.scenario)===fold(best.change)),'cycle')
  const child = {id:'s'+states.length,parent:s.id,parentHash:sha(s),level:states.length,
    phase:best.phase,scenario:best.change,hypothetical:true,assumptions:[...s.assumptions,assumption],
    incoming:{action:action.id,outcome:best.id}}
  const transition = {parent:s.id,actions,selectedAction:action.id,outcomes,
    selectedOutcome:best.id,child,when,assumption}
  validate('transition',transition,version)
  return {transition}
}

// Publish a completed file without overwriting any prior attempt.
export function write(path,text) {
  const tmp = path+'.'+randomUUID()
  writeFileSync(tmp,text,{flag:'wx',flush:true,mode:0o600})
  try { linkSync(tmp,path) } finally { unlinkSync(tmp) }
}
function commit(path,value,reason) {
  const text = pack(value)
  if (!existsSync(path)) write(path,text)
  check(read(path)===text,reason)
}
function invoke(command,msg,errorPath) {
  const p = spawnSync(command[0],command.slice(1),{input:msg,timeout:120000,killSignal:'SIGKILL',maxBuffer:Infinity})
  try {
    if (p.error) throw p.error
    const raw = decode(p.stdout)
    if (p.status!==0) write(errorPath,'exit '+(p.status ?? p.signal))
    return raw
  } catch (e) {
    write(errorPath,e.message)
    return ''
  }
}
export function run(dir,{adapter=bridge,reply=null,command,version}={}) {
  mkdirSync(dir,{recursive:true})
  const input = join(dir,'input.json'), end = join(dir,'terminal.json')
  version ??= existsSync(input) ? parse(read(input)).meta.schema : 'v1'
  const meta = source(adapter,version)
  const init = {meta,root:root(meta)}
  validate('state',init.root,version)
  commit(input,init,'source drift')
  const states = [init.root]
  let previous = sha(init), tries = 0, error = null, calls = 0, stop
  for (let n=1;n<=12 && tries<3 && states.length<=6;n++) {
    const stem = join(dir,String(n).padStart(2,'0'))
    const req = stem+'.request', raw = stem+'.raw', err = stem+'.error'
    if (existsSync(end) && !existsSync(req)) break
    const msg = prompt(meta,states,error)
    if (!existsSync(req)) {
      check(reply===null,'unsolicited response')
      write(req,msg)
      if (!command) return msg
      reply = invoke(command,msg,err)
    }
    check(read(req)===msg,'template drift')
    if (!existsSync(raw)) {
      if (reply===null) return 'PENDING '+String(n).padStart(2,'0')+'.request (supply original response only)'
      write(raw,reply)
      reply = null
    }
    const text = read(raw)
    const event = {n,attempt:++tries,state:states.at(-1).id,previous,prompt:digest(msg),raw:digest(text)}
    try {
      if (existsSync(err)) throw Error(read(err))
      Object.assign(event,resolve(states,text,version),{valid:true})
    } catch (e) {
      event.valid = false
      event.error = e.message
    }
    commit(stem+'.json',event,'commit mismatch')
    calls = n
    previous = sha(event)
    error = event.error ?? null
    if (event.stop) { stop = event.stop; break }
    if (event.transition) { states.push(event.transition.child); tries = 0 }
  }
  check(reply===null,'extra reply')
  const last = states.at(-1)
  const terminal = {last:last.id,chain:previous,level:last.level,phase:last.phase,calls,
    sequenceReached:last.phase==='Use Cases',progress:states.length>1}
  const status = stop ? {status:'stopped',detail:stop} : last.level===6 ?
    {status:'complete',code:'depth_limit',reason:'Six accepted consequences. No further expansion.',
      remaining:'Workshop agreement and assumptions unverified',resume:'Separate linked stage only'} :
    {status:'failed',reason:error || 'call budget'}
  Object.assign(terminal,status)
  commit(end,terminal,'terminal mismatch')
  return pack(terminal)
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const forceV2 = args[0]==='--v2'
  if (forceV2) args.shift()
  const [mode,dir,...cmd] = args
  check(dir && ['next','reply','auto'].includes(mode),'mode')
  check(mode!=='auto' || cmd.length,'adapter command required')
  console.log(run(dir,{version:forceV2 || !existsSync(join(dir,'input.json')) ? 'v2' : undefined,
    adapter:mode==='auto' ? 'command' : bridge,command:mode==='auto' ? cmd : undefined,
    reply:mode==='reply' ? read(0) : null}))
}
