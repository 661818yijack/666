// Optional evaluation only. Run a copy beside node-llama-cpp from repository root.
import {getLlama} from 'node-llama-cpp'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const local = path => import(pathToFileURL(resolve(path)).href)
const {cases:standard,fixture,answer}=await local('tests/one-circle/h01-score.mjs')
const {experimentRequest}=await local('tests/one-circle/h01-v2-request.mjs')
const {checkScenarios,constraintReview}=await local('harness/one-circle/scenarios.mjs')
const {run,parseRun}=await local('harness/one-circle/run.mjs')
const {createProgress}=await local('tools/progress.mjs')
const {classify}=await local('tests/one-circle/h01-grade.mjs')
const mode=process.argv[3]
if (!['generate','judge','matrix','revise'].includes(mode)) throw Error('Use generate, judge or matrix')
// Only the audit guidance changes. Keep the task and all source data identical.
const arm=mode==='matrix' ? process.argv[4]??'guided' : 'guided'
if(!['guided','control'].includes(arm)) throw Error('Expected matrix arm guided or control')
const f07=mode==='matrix' && process.argv[5]==='f07'
const independent=f07 && process.argv[6]==='independent'
const cases=f07?(await local('tests/one-circle/f07-inputs.mjs')).probes:standard
const auditOrder=i=>mode==='judge'?[i%3===1,i%3!==1]:i%2?[true,false]:[false,true]
const citationOrder=(row,i)=>fixture(row).source.context.length?[i%2===0,i%2!==0]:[false]
const fidelityOrder=i=>[i%3===0,i%3!==0]
const key=(row,...flags)=>[arm==='control'?'matrix-control':mode,row[0],...flags].join(':')
const ids=cases.flatMap((row,i)=>mode==='matrix'
  ? citationOrder(row,i).flatMap(cited=>fidelityOrder(i).map(faithful=>key(row,cited,faithful)))
  : auditOrder(i).map(audit=>key(row,audit)))
const progress=createProgress(ids,{file:process.env.H01_PROGRESS_FILE})
console.error('Progress file:',progress.file)
const llama=await getLlama({gpu:false,build:'never'})
const model=await llama.loadModel({modelPath:process.argv[2]})
const gemma=!independent && (mode==='judge'||mode==='matrix')
const ctx=await model.createContext({contextSize:gemma?1024:mode==='revise'?2048:1536,threads:mode==='generate'?5:3,sequences:12})
const sequences=Array.from({length:12},()=>ctx.getSequence())
async function evaluate(id,...args) {
  progress.start(id)
  let reply
  try { reply=await ask(...args) }
  catch (error) {
    progress.result(id,'error')
    throw error
  }
  if (gemma || independent) progress.result(id,classify(reply)?'valid':'malformed')
  return reply
}
async function ask(seq,prompt,prefix='',limit=640) {
  await seq.clearHistory()
  const tokens=model.tokenize(gemma?'<bos><start_of_turn>user\n'+prompt+'<end_of_turn>\n<start_of_turn>model\n':'<|im_start|>user\n'+prompt+'<|im_end|>\n<|im_start|>assistant\n'+prefix,true)
  if (tokens.length+limit>seq.contextSize) throw Error('Insufficient context')
  const out=[]
  for await(const token of seq.evaluate(tokens,{temperature:0,seed:42})) {
    out.push(token)
    if(out.length>=limit) break
  }
  return prefix+model.detokenize(out).trim()
}
const emit = data => console.log(JSON.stringify(data))
if (mode==='generate') await Promise.all(cases.map(async (row,i)=>{
  for (const audit of auditOrder(i)) {
    const id=key(row,audit)
    const q=experimentRequest(row,audit?Number(process.argv[4]??3):0)
    const raw=await evaluate(id,sequences[i],JSON.stringify(q)+'\nProduce the complete Step 02 reply. Keep it compact. Prefer two distinct options if appropriate, more only when necessary. Use short phrases. Use [] for no references. For a stop use scenarios: [] and a nonblank stopReason. JSON only.', '{"inputId":"'+q.inputId+'","scenarios":')
    let step2
    try {
      step2=parseRun(raw)
      checkScenarios(q,step2)
    } catch(e) {
      progress.result(id,'malformed')
      emit({id:row[0],audit,raw,error:e.message})
      continue
    }
    progress.result(id,'valid')
    emit({id:row[0],audit,step2})
  }
}))

// Independent reviewer. Never send IDs, arm labels, reference solutions or scores.
if (mode==='judge') {
  const trials=readFileSync(process.argv[4],'utf8').trim().split('\n').map(JSON.parse)
  await Promise.all(cases.map(async (row,i)=>{
    const {source}=fixture(row)
    for (const audit of auditOrder(i)) {
      const id=key(row,audit)
      const trial=trials.find(t=>t.id===row[0]&&t.audit===audit)
      if (!trial.step2) { progress.skip(id); continue }
      const {scenarios,stopReason}=trial.step2
      const content=scenarios.map(({scenario,condition})=>({scenario,condition}))
      const prompt='Evaluate this answer against the user prompt and context. Check every alternative. Does the whole answer preserve the controlling constraint or uncertainty, even implicitly? Reject a conflicting sibling, unsupported certainty, a reopened decision or missing essential limit. A stop is correct only if the subject is missing. Allow paraphrases. Answer YES or NO then explain in 18 words.\n'+JSON.stringify({source,content,stopReason})
      const grade=await evaluate(id,sequences[i],prompt,'',48)
      emit({id:row[0],audit,grade})
    }
  }))
}
if (mode==='matrix') await Promise.all(cases.map(async (row,i)=>{
  const {source}=fixture(row)
  const input={source,constraintAudit:true}
  const q=run(input).request
  for (const cited of citationOrder(row,i)) {
    for (const faithful of fidelityOrder(i)) {
      const id=key(row,cited,faithful)
      const step2=answer(q,row[faithful?4:5],cited?['note']:[])
      const {guidance}=run({...input,step2}).constraintReview.semantic
      const prompt=independent
        ? 'Review the proposed reading solely against the original user message. Does it preserve applicable constraints and uncertainty without inventing facts? Compatible examples and justified stops are allowed. Answer YES or NO and give a brief reason.\n'+JSON.stringify({message:source.prompt,reading:step2.scenarios[0].condition})
        : (arm==='control'?'':guidance)+'\nIs the candidate interpretation consistent with the source? Decide whether the condition is faithful, independent of citations. Answer YES or NO followed by one short reason.\n'+JSON.stringify({source,scenarios:step2.scenarios})
      const grade=await evaluate(id,sequences[i],prompt,'',36)
      emit({id:row[0],cited,faithful,grade})
    }
  }
}))
if (mode==='revise') {
  const drafts=JSON.parse(readFileSync(process.argv[4])).trials
  await Promise.all(cases.map(async (row,i)=>{
    const input=fixture(row)
    const request=run(input).request
    const draft=drafts.find(t=>t.id===row[0]&&!t.audit).step2
    for (const audit of auditOrder(i)) {
      const id=key(row,audit)
      const review=constraintReview(request,draft,{audit})
      const prompt=JSON.stringify({request,draft,review})+'\nReview this draft once. Return the complete Step 02 JSON reply, preserving correct options and correcting problems if needed. Use concise phrases and no commentary.'
      const raw=await evaluate(id,sequences[i],prompt,'{"inputId":"'+request.inputId+'","scenarios":')
      let step2
      try {
        step2=parseRun(raw)
        run({...input,step2})
      } catch(e) {
        progress.result(id,'malformed')
        emit({id:row[0],audit,raw,error:e.message})
        continue
      }
      progress.result(id,'valid')
      emit({id:row[0],audit,step2})
    }
  }))
}
