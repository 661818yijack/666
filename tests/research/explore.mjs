// One active objective. A state is a canonical string within its scenario.
// review(batch) returns {id, relation, basis} rows. verify(link) is an independent rule.
export async function explore(root, mode, links, {review, verify, budget = 6}) {
  if (!['F', 'R'].includes(mode) || !Number.isSafeInteger(budget) || budget < 0)
    throw new TypeError('Expected F or R and a nonnegative batch budget')
  const expected = mode === 'F' ? 'effect' : 'cause'
  const log = []
  const valid = value => typeof value === 'string' && value.trim() && !/^(END|NONE|NULL)$/i.test(value.trim())
  const input = structuredClone(links)
  if (input.some(x => !valid(x.id)) || new Set(input.map(x => x.id)).size !== input.length)
    throw new Error('Register a unique ID for each proposal')

  async function visit(paths, depth) {
    const next = []
    for (const path of paths) {
      const parent = path.at(-1)
      const options = input.filter(x => x.mode === mode && x.parent === parent)
      if (!options.length) {
        log.push({mode, path, depth, state:parent, reason:depth === 6 ? 'depth limit' : 'no proposals supplied'})
        continue
      }
      const batch = depth < 6 ? options.slice(0, 6) : []
      let rows = [], failure
      if (batch.length && budget > 0) {
        budget--
        try { rows = await review(structuredClone(batch)) }
        catch { failure = 'review failed' }
      } else if (batch.length) failure = 'budget exhausted'

      const added = new Set()
      for (const [i, link] of options.entries()) {
        const {id, candidate} = link
        const matches = Array.isArray(rows) ? rows.filter(x => x?.id === id) : []
        const {relation, basis} = matches[0] ?? {}
        const record = (action, reason) =>
          log.push({id, mode, path, candidate, relation, basis, action, reason,
            depth: action === 'advance' ? depth + 1 : depth,
            state: action === 'advance' ? candidate : parent})
        if (i >= batch.length) { record('attach', 'defer to linked stage'); continue }
        if (failure) { record('hold', failure); continue }
        if (matches.length !== 1 || !valid(basis) || !valid(candidate)) {
          record('hold', 'invalid review')
        } else if (relation !== expected) {
          if (['peer','check','repeat','pivot','effect','cause'].includes(relation)) record('attach', relation)
          else record('hold', relation === 'unknown' ? basis : 'invalid relation')
        } else if (path.includes(candidate) || added.has(candidate)) {
          record('attach', 'repeated state')
        } else {
          let ok
          try { ok = await verify(structuredClone(link)) }
          catch { record('hold', 'rule failed'); continue }
          if (ok !== true) { record('hold', 'rule did not confirm the change'); continue }
          record('advance', basis)
          added.add(candidate)
          next.push([...path, candidate])
        }
      }
    }
    if (next.length) await visit(next, depth + 1)
  }
  await visit([[root]], 0)
  return log
}
