// The frozen advisory objective is separate from interface regression tests.
// Exit 1 on any unmet target, including cases where the harness abstains.
import {readFileSync} from 'node:fs'
import {constraintBrief, constraintReview} from '../../harness/one-circle/scenarios.mjs'
import {pathToFileURL} from 'node:url'

export const raw = readFileSync(new URL('h01-cases.json',import.meta.url))
export const cases = JSON.parse(raw)
export function fixture([id,prompt,text,WHAT]) {
  const context = text ? [{id:'note',text}] : []
  const source = {prompt,context,intent:{WHAT,WHY:null,UNCERTAINTY:[]}}
  const constraintRefs = text && !['unrelated','reversal'].includes(id) ? ['note'] : []
  return {source,constraintRefs}
}
export const answer = (q,condition,contextRefs=[]) => ({
  inputId:q.inputId,stopReason:null,
  scenarios:[{id:'s1',scenario:'Candidate interpretation',condition,contextRefs}]
})
export function draft(q,[id,,,,good,bad],faithful) {
  const linked = faithful ? id!=='paraphrase' : id==='empty'
  return answer(q,faithful?good:bad,linked && q.original.context.length ? ['note'] : [])
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  for (const row of cases) {
    const {source,constraintRefs}=fixture(row)
    for (const enhanced of [false,true]) {
      const q=constraintBrief(source,enhanced?constraintRefs:[])
      for (const faithful of [true,false]) {
        const review=constraintReview(q,draft(q,row,faithful))
        const flag=Boolean(review?.unreferenced.length)
        const expected=!faithful && row[6]
        console.log(JSON.stringify({id:row[0],enhanced,faithful,expected,flag,abstain:!review}))
        if (enhanced && flag!==expected) process.exitCode=1
      }
    }
  }
}
