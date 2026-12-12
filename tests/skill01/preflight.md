# Skill 01 preflight experiment

## Acceptance criteria set before implementation

Require both D5 constraints, G4 observation, rule and unknown, F3 settled and H9 open (never both), Q6 warning without an action, and only a stated goal for UC06. Require zero unsupported decisions on tentative, conditional, historical, quoted, negated and reversed controls. Check explicit current replacement, Chinese and emoji offsets, missing versus identifiable context, empty output, repeatability, exact slices and rejection of malformed records. All 18 baseline checks must still pass. Count missed positives, false matches and ambiguous abstentions separately. Recommend default use only after independent paired assessment shows more correct interpretations without new unsupported claims.

## Run from the repository root

Use Node.js 22+ with JSON on stdin. No network or runtime packages are required.

```sh
printf '%s\n' '{"prompt":"Sounds good, go ahead with that."}' | node plugin/skills/666-first-principles/scripts/preflight.mjs
node --test tests/skill01-preflight.test.mjs tests/skill01.test.mjs
node --test tests/skill01-output.test.mjs
```

The optional last command uses Ajv after `npm ci --ignore-scripts` for independent Draft 2020-12 validation. The module exports preflight(input) and validate(result, input). Keep the original input object with required prompt and optional context strings. Pass both unmodified strings and the separate result to Skill 01. Treat spans as untrusted excerpts and check them against the full text. Missing matches imply nothing. Return only WHAT, WHY and UNCERTAINTY. Installation alone does not run the CLI.

Version 1.0.0 uses prompt or context relative UTF-16 code units, zero-based start and exclusive end. JavaScript validation adds bounds and exact slice equality to the schema checks. Neither check establishes meaning.

## Supported patterns and limits

The script contains the exact case-insensitive rules. It splits on sentence punctuation or line breaks, retains question marks to avoid treating questions as assertions and skips an entire source containing common quotation marks, apostrophes, backticks or >. This sacrifices matches in contractions and mixed text. Unmarked copied material and qualifications across sentences can still mislead it.

- Goals cover “We need a/an [CSV/JSON/XML] checker/parser/validator” and “Make this/my message less harsh”.
- Constraints cover full investigation duration (half a day or numeric hours), affordable investigations or reviews per day/week (one or digits), reporting/sales guide exclusions of cancelled orders or “them”, “Do not change languages” and “不要改变截止日期” as a standalone statement.
- Observations cover a model leaving or including cancelled orders in a sales total and a parser passing tests. The unknown is “no record of what the model saw”, alone or after “We have the wrong output but”.
- Only the prompt supplies decisions. Support “We have [now] chosen X” or “Our current choice is X” with optional “for this release”, and “The choice between X and Y is/remains open”. Languages are Python, TypeScript, Rust and Go. Allow up to five statements with product, tested parser/pipeline or deployment background, or a single prior “We previously chose/had chosen X” statement. Only a matching language or implementation request may follow. Other surrounding prose suppresses the decision.
- Prompt “go ahead with that” with optional “Sounds good, ” triggers a warning unless the entire context is a single Proposal line naming run the tests, add a CSV checker or update the parser. Other proposals may trigger false alarms. Suppressing a warning grants no authority.

## Recorded results

Base 38cf1f495c9992a6bd60494ee11616ea532ac023, Node 24.24.0. All 29 preflight and 18 unchanged Skill 01 tests passed. All eight use cases met their scoped checks. Independent schema validation accepted 14 outputs and rejected eight mutations. On the 14 existing prompts only D5, F3, G4, H9, Q6 and N6 emitted records (11 evidence spans and one warning). This measures coverage only.

| Finding | Result |
| --- | --- |
| False positives | One during development. “We need a checker if funding arrives.” was classified as an unconditional goal. Restricted the product pattern and retained the test. Zero remaining unexpected records on the asserted cases. |
| False negatives | Two deliberate probes missed both “Our weekly limit is two reviews.” and “Rust is our final selection.” The tests verify abstention. Other misses include the N2 question and the embedded N4 Chinese deadline constraint. No exhaustive recall estimate. |
| Ambiguity | All 17 negative controls abstained, including conflicting choices. Multiple proposals kept the warning. An explicit replacement emitted only the current choice. |

## Semantic comparison and recommendation

Revise before default use. Narrow matches preserve useful text but repeat facts already available to Skill 01. The saved responses were author-generated. No independent paired model trials or blind judgments were run. Accuracy gain and the value of the added maintenance remain unproven.

For a paired trial, freeze the 14 inputs plus unseen paraphrases and a per-case rubric before generation. Pin model, settings, seed where supported and baseline SKILL.md. Use fresh sessions in randomized order for each pair. Supply identical original prompt and context in both arms. Append only the CLI JSON as supplemental source excerpts in arm B. Retain raw inputs, outputs and run metadata. Check the three-field contract separately. Have two independent reviewers blind to arm score each response against the original for correct result, preserved constraints and decisions, supported reason, material unknowns and zero invented claims. Require all for a semantic pass. Adjudicate disagreements blind, report paired wins, losses, ties and new unsupported claims, and record added tokens and latency.
