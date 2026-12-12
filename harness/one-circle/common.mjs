import { createHash } from 'node:crypto'
import { validateOutput } from '../../plugin/skills/666-first-principles/scripts/validate-output.mjs'

export function assert(ok, message) { if (!ok) throw new Error(message) }
export function record(value, required, optional = []) {
  assert(value && typeof value === 'object' && !Array.isArray(value), 'expected an object')
  for (const key of required) assert(Object.hasOwn(value, key), 'missing field: ' + key)
  for (const key of Object.keys(value)) {
    assert(required.includes(key) || optional.includes(key), 'unexpected field: ' + key)
  }
}
export function line(value, field) {
  assert(typeof value === 'string' && value.trim().length > 0, 'nonblank ' + field + ' required')
}
export function id(value) {
  assert(typeof value === 'string' && /^[a-z][a-z0-9_-]{0,63}$/.test(value), 'invalid id')
}
export function group(value, min, max, name) {
  assert(Array.isArray(value) && value.length >= min && value.length <= max,
    name + ' must contain ' + min + ' to ' + max + ' items')
}
export function distinct(items, description) {
  assert(new Set(items).size === items.length, 'duplicate ' + description)
}
export const normalized = text => text.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase()
export function references(ids, allowed) {
  group(ids, 0, allowed.length, 'references')
  distinct(ids, 'references')
  assert(ids.every(ref => allowed.includes(ref)), 'unknown reference')
}
export function bp(value, label) {
  assert(Number.isInteger(value) && value >= 0 && value <= 10000, label + ' must be integer basis points (0–10000)')
}
export function source(value) {
  record(value, ['prompt', 'context', 'intent'])
  line(value.prompt, 'original prompt')
  group(value.context, 0, Number.MAX_SAFE_INTEGER, 'context')
  for (const item of value.context) {
    record(item, ['id', 'text'])
    id(item.id)
    line(item.text, 'context text')
  }
  distinct(value.context.map(x => x.id), 'context IDs')
  assert(validateOutput(value.intent).valid, 'invalid Skill 01 intent record')
  return value
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
  }
  return value
}
export const fingerprint = value =>
  createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex')
export function brief(step, original, inputs, guidance, replyShape) {
  guidance = ['Return one JSON object matching replyShape. Copy inputId exactly.', ...guidance]
  const inputId = fingerprint({step, original, inputs, guidance, replyShape})
  return {step, inputId, original, inputs, guidance, replyShape:{inputId,...replyShape}}
}
export function linked(request, reply, fields) {
  record(reply, ['inputId', ...fields])
  assert(reply.inputId === request.inputId, 'reply does not match current stage input')
}
