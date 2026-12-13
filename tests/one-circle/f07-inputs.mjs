import {readFileSync} from 'node:fs'
import {cases} from './h01-score.mjs'

const fresh=JSON.parse(readFileSync(new URL('f07-cases.json',import.meta.url)))
let next=0
export const probes=cases.map(row=>row[2]?fresh[next++]:row)
export const originalIds=new Set(cases.filter(row=>!row[2]).map(row=>row[0]))
