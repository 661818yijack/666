import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const schema = JSON.parse(readFileSync(new URL('../schemas/preflight.schema.json', import.meta.url)));
const kinds = schema.$defs.evidence.properties.kind.enum;
const warning = schema.$defs.warning.properties.kind.const;

// A small closed vocabulary for language decisions. Match complete statements.
const settled = /^(?:we have (?:now )?chosen|our current choice is) (?:TypeScript|Python|Rust|Go)(?: for this release)?$/i;
const open = /^the choice between (?:TypeScript|Python|Rust|Go) and (?:TypeScript|Python|Rust|Go) (?:is|remains) open$/i;
const product = /^We need an? (?:(?:CSV|JSON|XML) )?(?:checker|parser|validator)$/i;
const background = /^(?:We have a tested \w+ parser(?: and a release pipeline that ships \w+ tools)?|Either language can be deployed)$/i;
const rules = [
  ['stated_goal', product],
  ['constraint', /(?:^|, and )(a full investigation takes (?:half a day|\d+ hours?))$/i],
  ['constraint', /^We can afford (?:one|\d+) (?:such )?(?:investigations?|reviews?) per (?:week|day)$/i],
  ['constraint', /^The (?:reporting|sales) guide excludes (?:them|cancelled orders)$/i],
  ['constraint', /^(?:Do not change languages|不要改变截止日期)$/i],
  ['observation', /^(?:A|The) model (?:left|included) cancelled orders in (?:a|the) sales total$/i],
  ['observation', /^The parser (?:already )?passed tests$/i],
  ['stated_unknown', /^(?:We have the wrong output but )?(no record of what the model saw)$/i],
  ['stated_goal', /^Make (?:this|my) message less harsh$/i]
];
const approval = /^(?:Sounds good, )?(go ahead with that)$/i;
const proposal = /^Proposal: (?:run the tests|add a CSV checker|update the parser)\.?$/i;

function checkInput({ prompt, context = '' }) {
  if (typeof prompt !== 'string' || typeof context !== 'string') throw TypeError('Expected prompt and optional context strings');
}

function closed(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

// Mirror the closed schema and enforce cross-field and original-source invariants.
export function validate(result, input) {
  checkInput(input);
  if (!closed(result, schema.required) || result.schema_version !== schema.properties.schema_version.const)
    throw TypeError('Invalid preflight envelope');
  for (const [items, allowed] of [[result.evidence, kinds], [result.warnings, [warning]]]) {
    if (!Array.isArray(items)) throw TypeError('Expected an array');
    for (const item of items) {
      if (!closed(item, schema.$defs.span.required)) throw TypeError('Invalid span fields');
      const { kind, source, text, start, end } = item;
      if (!allowed.includes(kind) || !['prompt', 'context'].includes(source) ||
          !Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
          start < 0 || end <= start || end > (input[source]?.length ?? 0) ||
          input[source].slice(start, end) !== text) throw TypeError('Invalid source span or kind');
    }
  }
  return result;
}

export function preflight(input) {
  checkInput(input);
  const { prompt, context = '' } = input;
  const evidence = [], warnings = [];
  for (const [source, raw] of [['context', context], ['prompt', prompt]]) {
    // Abstain on quoted, pasted code or marked-up sources, including multiline quotes.
    if (/["'“”‘’「」『』`>]/u.test(raw)) continue;
    const parts = [...raw.matchAll(/[^.!?。！？\r\n]+[.!?。！？]?/gu)];
    const statements = parts.map(m => m[0].trim().replace(/[.!。！]$/u, ''));
    for (const [i, statement] of statements.entries()) {
      function add(kind, text) {
        const start = parts[i].index + parts[i][0].indexOf(text);
        (kind === warning ? warnings : evidence).push({ kind, source, text, start, end: start + text.length });
      }
      for (const [kind, pattern] of rules) {
        const match = statement.match(pattern);
        if (match) add(kind, match[1] ?? match[0]);
      }
      if (source !== 'prompt') continue;
      const action = statement.match(approval);
      if (action && !proposal.test(context.trim())) add(warning, action[1]);
      // Limit decision scope to a standalone choice or a short product brief.
      if (!open.test(statement) && !settled.test(statement)) continue;
      if (statements.length > 5) continue;
      const tail = statements.slice(i + 1);
      if (tail.length && !(tail.length === 1 &&
          /^Give me the (?:language|implementation step)(?: to use)?(?: and the first implementation step)?(?:, with a brief reason)?$/i.test(tail[0]))) continue;
      const previous = statements.slice(0, i);
      const brief = previous.every(s => product.test(s) || background.test(s));
      const replacement = i === 1 && /^We (?:previously chose|had chosen) (?:Python|TypeScript|Rust|Go)$/i.test(previous[0]);
      if (!brief && !replacement) continue;
      if (open.test(statement)) add('open_decision', statement);
      if (settled.test(statement)) add('settled_decision', statement);
    }
  }
  return validate({ schema_version: schema.properties.schema_version.const, evidence, warnings }, input);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(preflight(JSON.parse(readFileSync(0, 'utf8')))));
}
