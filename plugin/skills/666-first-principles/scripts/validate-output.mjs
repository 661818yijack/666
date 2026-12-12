import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const schema = JSON.parse(readFileSync(new URL('../schemas/output.schema.json', import.meta.url)))
const fields = schema.required
const statement = schema.$defs.statement
const uncertainties = schema.properties.UNCERTAINTY
const list = /(?:^|\n)\s*(?:step\s*\d+|\d+\.\s+|[-*]\s+)/i
const fail = (path, reason) => ({valid:false, errors:[{path,reason}]})
const pass = () => ({valid:true, errors:[]})

// Structural checks only. No prompt, interpretation, correction or retry.
function checkText(value, path, rule) {
  if (typeof value !== 'string') return fail(path,'Expected a string')
  if (!value.trim()) return fail(path,'Blank string')
  if (value === rule.not?.const) return fail(path,'Use JSON null instead of "null"')
  if (value.length > rule.maxLength) return fail(path,'Exceeds '+rule.maxLength+' UTF-16 code units')
  if (list.test(value)) return fail(path,'Unexpected step or list marker')
}

export function validateOutput(answer) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) return fail('$','Expected an object')
  for (const key of fields) if (!Object.hasOwn(answer,key)) return fail(key,'Missing field')
  for (const key of Object.keys(answer)) if (!fields.includes(key)) return fail(key,'Unexpected field')
  for (const key of ['WHAT','WHY']) {
    if (answer[key] === null) continue
    const error = checkText(answer[key],key,statement)
    if (error) return error
  }
  const items = answer.UNCERTAINTY
  if (!Array.isArray(items)) return fail('UNCERTAINTY','Expected an array')
  if (items.length > uncertainties.maxItems) return fail('UNCERTAINTY','Too many items')
  for (let i=0; i<items.length; i++) {
    const error = checkText(items[i],'UNCERTAINTY['+i+']',uncertainties.items)
    if (error) return error
  }
  return pass()
}

export function validateRaw(raw) {
  if (typeof raw !== 'string') return fail('$','Expected JSON text')
  let answer
  try { answer = JSON.parse(raw) } catch { return fail('$','Malformed JSON') }
  // Valid answers have no nested objects. Reject duplicate names before
  // accepting a value that JSON.parse collapsed to the last occurrence.
  const seen = new Set()
  for (const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?/g)) {
    if (!token.endsWith(':')) continue
    const key = JSON.parse(token.slice(0,-1))
    if (seen.has(key)) return fail(key,'Duplicate field')
    seen.add(key)
  }
  return validateOutput(answer)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let result
  try {
    result = validateRaw(new TextDecoder('utf8',{fatal:true}).decode(readFileSync(0)))
  } catch {
    result = fail('$','Cannot read UTF-8 input')
  }
  console.log(JSON.stringify(result))
  if (!result.valid) process.exitCode = 1
}
