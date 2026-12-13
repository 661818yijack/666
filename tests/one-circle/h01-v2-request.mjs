// Reconstruct discarded generation experiments for replay only.
import {readFileSync} from 'node:fs'
import {brief} from '../../harness/one-circle/common.mjs'
import {run} from '../../harness/one-circle/run.mjs'
import {fixture} from './h01-score.mjs'
export const data=JSON.parse(readFileSync(new URL('h01-v2-evidence.json',import.meta.url)))
export function experimentRequest(row,pass) {
  const q=run(fixture(row)).request
  if(!pass) return q
  const {inputId,...shape}=q.replyShape
  const extra=[null,data.firstGuidance,data.secondGuidance,data.thirdGuidance][pass]
  const request=brief(2,q.original,{...q.inputs,constraintAudit:true},[...q.guidance.slice(1),...extra],shape)
  if(pass===1) return request
  const {original,replyShape,...instructions}=request
  return {...instructions,original,replyShape}
}
