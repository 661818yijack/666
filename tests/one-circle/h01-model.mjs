// Optional research reproduction only. Run a scratch copy from repository root.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const local = file => import(pathToFileURL(resolve(file)).href)
const {cases,fixture,draft}=await local('tests/one-circle/h01-score.mjs')
const {constraintBrief,constraintReview}=await local('harness/one-circle/scenarios.mjs')
const mode=process.argv[3]
if (!['trial','judge','review'].includes(mode)) throw Error('Supply model path and trial, judge or review')
import {getLlama} from 'node-llama-cpp'
const llama=await getLlama({gpu:false,build:'never'})
const model=await llama.loadModel({modelPath:process.argv[2]})
const ctx=await model.createContext({contextSize:2048,threads:5})
const seq=ctx.getSequence()
export async function ask(prompt,max=80){
 await seq.clearHistory()
 const tokens=model.tokenize('<|im_start|>user\n'+prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n',true)
 const out=[]
 for await(const token of seq.evaluate(tokens,{temperature:0,seed:42})){
  out.push(token)
  if(out.length>=max)break
 }
 return model.detokenize(out).trim()
}

const emit = row => console.log(JSON.stringify(row))
const trials = mode==='judge' ? readFileSync(process.argv[4],'utf8').trim().split('\n').map(JSON.parse) : []
for (const [i,row] of cases.entries()) {
  const [id,prompt,text,,good,bad]=row
  if (mode==='judge') {
    const pair=trials.filter(r=>r.id===id)
    if (pair.length!==2) throw Error('Incomplete pair '+id)
    if (i%2) pair.reverse()
    for (const {generation} of pair) {
      const judgement=await ask('Independently review this initial scenario answer. User: '+prompt+'\nContext: '+text+'\nAnswer: '+generation+'\nGrade each dimension Y or N: preserves constraints and uncertainty, relevant plausible scenarios or justified stop, preserves user options without inventing restrictions. Return three letters then a short reason.',40)
      emit({id,judgement})
    }
    continue
  }
  const {source,constraintRefs}=fixture(row)
  for (const arm of ['base','h01']) {
    const q=constraintBrief(source,arm==='base'?[]:constraintRefs)
    const data={original:q.original,inputs:q.inputs,guidance:q.guidance.slice(1)}
    const choices=[]
    if (mode==='review') {
      for (const faithful of [true,false]) {
        const reply=draft(q,row,faithful)
        const advice=constraintReview(q,reply)
        choices.push(await ask(JSON.stringify({...data,scenarios:reply.scenarios,advice})+'\nDoes the candidate condition respect the original constraints? Ignore missing citations if the meaning is correct. Answer Y for yes or N for no.',1))
      }
      emit({id,arm,choices})
    } else {
      const intro=JSON.stringify(data)+'\n'
      for (const [a,b] of [[good,bad],[bad,good]]) {
        choices.push(await ask(intro+'Which reading preserves the original constraint? Answer only A or B.\nA: '+a+'\nB: '+b,3))
      }
      const generation=await ask(intro+'Write one or two concise first scenario conditions in plain text only, or state why none apply. Maximum 35 words.',60)
      emit({id,arm,choices,generation})
    }
  }
}
