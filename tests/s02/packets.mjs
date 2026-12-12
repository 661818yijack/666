// Print a single input. No model calls or file writes. The grading key is never read.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
const messages = read('requests.json')
const protocol = read('protocol.json')

export function packet(mode, key, texts = messages, rules = protocol) {
  if (mode === 'reader') {
    const order = rules.assignments[Number(key) - 1]
    if (!order) throw Error('Unknown reader')
    return [rules.readerInstruction, ...order.map(k => k + ' ' + texts[k])].join('\n')
  }
  if (!['ordinary', '666'].includes(mode) || !Object.hasOwn(texts, key)) {
    throw Error('Expected ordinary or 666 and a valid request key')
  }
  return {
    instruction: mode === '666' ? rules.common + '\n' + rules.addition : rules.common,
    user: texts[key]
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = packet(process.argv[2], process.argv[3])
  process.stdout.write(typeof input === 'string' ? input : JSON.stringify(input))
}
