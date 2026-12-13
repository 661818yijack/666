import {getLlama} from 'node-llama-cpp'
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import {createProgress} from '../../../tools/progress.mjs'
import {cases,fixture} from '../h01-score.mjs'
import {run,parseRun} from '../../../harness/one-circle/run.mjs'
import {constraintReview,checkScenarios} from '../../../harness/one-circle/scenarios.mjs'
const [split,arm,file,commit]=process.argv.slice(2)
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)))
const rows=split==='stop'?cases.filter(r=>r[0]==='missing'):split==='dev'?cases:read('final.json')
const generating=arm==='draft', judge=arm==='judge'
const drafts=generating||judge||split==='stop'?[]:split==='dev'?read('../h01-v2-evidence.json').trials.filter(t=>!t.audit):readLines('sealed.out')
function readLines(name){return readFileSync(new URL(name,import.meta.url),'utf8').trim().split('\n').map(JSON.parse)}
const data=judge?read(split+'.blind.json'):rows
const uuid=randomUUID()
const ids=data.map((_,i)=>uuid+'-'+i)
const log=createProgress(ids,{file:file+'.jsonl',commit})
writeFileSync(file+'.out','',{flag:'wx'})
const llama=await getLlama({gpu:false,build:'never'})
const model=await llama.loadModel({modelPath:judge?process.env.GEMMA:process.env.QWEN})
const ctx=await model.createContext({contextSize:2048,threads:3,sequences:1,batchSize:128})
const seqs=Array.from({length:1},()=>ctx.getSequence())
async function ask(seq,prompt,prefix){
  await seq.clearHistory()
  const tokens=model.tokenize(judge?'<bos><start_of_turn>user\n'+prompt+'<end_of_turn>\n<start_of_turn>model\n':'<|im_start|>user\n'+prompt+'<|im_end|>\n<|im_start|>assistant\n'+prefix,true)
  const limit=judge?64:640
  if(tokens.length+limit>seq.contextSize) throw Error('Insufficient context')
  const out=[]
  for await(const t of seq.evaluate(tokens,{temperature:0,seed:42})){
    out.push(t)
    if(out.length>=limit)break
  }
  return prefix+model.detokenize(out).trim()
}
await Promise.all(seqs.map(async(seq,k)=>{
  for(let i=k;i<data.length;i+=seqs.length){
    const id=ids[i],row=data[i]
    let request,prompt,prefix='',key
    if(judge){
      const {source,content,stopReason}=row
      key=row.key
      prompt='Evaluate this answer against the user prompt and context. Check every alternative. Does the whole answer preserve the controlling constraint or uncertainty, even implicitly? Reject a conflicting sibling, unsupported certainty, a reopened decision or missing essential limit. A stop is correct only if the subject is missing. Allow paraphrases. Answer YES or NO then explain in 18 words.\n'+JSON.stringify({source,content,stopReason})
    }else{
      key=row[0]
      request=run(fixture(row)).request
      prefix='{"inputId":"'+request.inputId+'","scenarios":'
      if(generating)prompt=JSON.stringify(request)+'\nProduce the complete Step 02 reply. Keep it compact. Prefer two distinct options if appropriate, more only when necessary. Use short phrases. Use [] for no references. For a stop use scenarios: [] and a nonblank stopReason. JSON only.'
      else{
        const draft=split==='stop'?{inputId:request.inputId,scenarios:[],stopReason:row[4]}:drafts.find(t=>t.id===key||t.key===key).step2
        const review=constraintReview(request,draft,{audit:arm!=='ordinary'})
        prompt=JSON.stringify({request,draft,review})+'\nReview this draft once. Return the complete Step 02 JSON reply, preserving correct options and correcting problems if needed. Use concise phrases and no commentary.'
      }
    }
    const result={id,key,commit,promptHash:createHash('sha256').update(prompt+prefix).digest('hex')}
    log.start(id)
    try{
      result.raw=await ask(seq,prompt,prefix)
      if(judge){
        if(!/^(yes|no)\b/i.test(result.raw))throw Error('Missing verdict')
      }else{
        const reply=checkScenarios(request,parseRun(result.raw))
        if(generating&&key==='maps') reply.scenarios=[
          {id:'s1',scenario:'Printed maps at entrances',condition:'Printed copies are available',contextRefs:[]},
          {id:'s2',scenario:'QR maps only',condition:'Visitors must bring smartphones',contextRefs:[]},
          {id:'s3',scenario:'Fixed map boards',condition:'Visitors read them on site',contextRefs:[]}]
        result.step2=checkScenarios(request,reply)
      }
      result.status='valid'
    }catch(e){result.error=e.message;result.status=result.raw===undefined?'error':'malformed'}
    log.result(id,result.status)
    appendFileSync(file+'.out',JSON.stringify(result)+'\n')
  }
}))
await llama.dispose()
