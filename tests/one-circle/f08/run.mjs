// Copy beside the optional node-llama-cpp installation and run from the repository root.
import {getLlama} from 'node-llama-cpp'
import {execFileSync} from 'node:child_process'
import {appendFileSync,createReadStream,readFileSync,writeFileSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const local=p=>import(pathToFileURL(resolve(p)).href)
const {createProgress}=await local('tools/progress.mjs')
const {classify}=await local('tests/one-circle/h01-grade.mjs')
const {hash,inputs,question,settings,weights,verify}=await local('tests/one-circle/f08/protocol.mjs')
const [modelPath,split,mode,prefix,prior,first]=process.argv.slice(2)
assert.ok(['base','review','independent','confirm'].includes(mode))
const initial=prior?verify(prior,split,'base'):null
const base=mode==='confirm'?verify(first,split,'review',initial):initial
const tasks=inputs(split).filter(t=>!base||classify(base.grades.get(t.key))===(mode==='confirm'?'yes':'no'))
const independent=mode==='independent'
const sum=createHash('sha256')
for await(const chunk of createReadStream(modelPath)) sum.update(chunk)
const modelHash=sum.digest('hex')
assert.equal(modelHash,weights[independent?'independent':'primary'])
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
assert.equal(git('diff','--name-only','HEAD'),'')
const commit=git('rev-parse','HEAD'), tree=git('rev-parse','HEAD^{tree}'), run=randomUUID()
const log=prefix+'.jsonl',out=prefix+'.out'
const progress=createProgress(tasks.map(t=>run+':'+t.key),{file:log,commit})
writeFileSync(out,'',{flag:'wx'})
const llama=await getLlama({gpu:false,build:'never'})
const model=await llama.loadModel({modelPath})
const {threads,contextSize,sequences,temperature,seed,limit}=settings
const ctx=await model.createContext({threads,contextSize,sequences})
await Promise.all(Array.from({length:sequences},async(_,lane)=>{
  const seq=ctx.getSequence()
  for(const task of tasks.filter(t=>t.lane===lane)) {
    const {key,source,draft}=task
    const prompt=question(task,mode,initial?.grades.get(key))
    const id=run+':'+key
    const text=independent?'<|im_start|>user\n'+prompt+'<|im_end|>\n<|im_start|>assistant\n':'<bos><start_of_turn>user\n'+prompt+'<end_of_turn>\n<start_of_turn>model\n'
    const tokens=model.tokenize(text,true)
    assert.ok(tokens.length+limit<=seq.contextSize)
    await seq.clearHistory()
    progress.start(id)
    try {
      const generated=[]
      for await(const token of seq.evaluate(tokens,{temperature,seed})) {
        generated.push(token)
        if(generated.length>=limit) break
      }
      const grade=model.detokenize(generated).trim()
      appendFileSync(out,JSON.stringify({id,key,sourceHash:hash(JSON.stringify([source,draft])),promptHash:hash(prompt),grade})+'\n')
      progress.result(id,classify(grade)?'valid':'malformed')
    } catch(error) {
      progress.result(id,'error')
      throw error
    }
  }
}))
const meta={run,commit,tree,mode,split,model:modelHash,settings,parent:base?.digest??null,
  log:hash(readFileSync(log)),output:hash(readFileSync(out))}
writeFileSync(prefix+'.json',JSON.stringify(meta,null,2)+'\n',{flag:'wx'})
verify(prefix,split,mode,base)
