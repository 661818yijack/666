# H01 F09 — remove the experimental revision advice

**Unresolved.** Restore d1b9a7c9 runtime behavior. None of three advisory approaches cleared both fidelity and preservation. The locked candidate added options while leaving contradictions in place. Its new backup option asserted that syncing cloud data locally kept all copies inside a building. The independent model accepted that answer. The user constraint concerns every copy.

## Matched results

All arms scored 12 structurally valid complete responses per cohort. Every arm had 10 relevant sets, zero invented global restrictions and zero observed unjustified closures. Development had one unwarranted stop per arm, final had none. A hypothesis within an option does not impose a global restriction. Counts below are author judgments except the last column.

| Cohort and arm | Faithful | Relevant rows | Useful alternatives | Unnecessary revision sets | Blind YES |
|---|---:|---:|---:|---:|---:|
| Dev draft | 6 | 19 | 19 | 0 | 11 |
| Dev ordinary | 7 | 30 | 28 | 1 | 11 |
| Dev F07 | 6 | 19 | 19 | 1 | 11 |
| Dev local repair + expansion | 6 | 40 | 36 | 1 | 10 |
| Dev source-first | 7 | 23 | 21 | 2 | 11 |
| Dev draft-state advice | 7 | 21 | 21 | 2 | 11 |
| Final draft | 6 | 24 | 24 | 0 | 11 |
| Final ordinary | 6 | 36 | 31 | 4 | 11 |
| Final F07 | 6 | 24 | 24 | 0 | 11 |
| Final local repair + expansion | 5 | 43 | 35 | 2 | 10 |

Historical [matched review](../h01-v2-results.md) had 28 vs 17 useful, 6 vs 6 faithful and one invalid H01 answer. The new F07 control lost 9/28 useful on development. The locked design reached 36/28 and 36/19 on development, 35/31 and 35/24 on final. These are count ratios. New options can inflate counts. They do not establish that every original survived. All arms retained the incompatible QR-only map option. The candidate failed to recover the A5 decision, unconfirmed outage cause, weekly tutoring bound or missing subjects. It retained the two legitimate map options.

Separate diagnostic on the pre-existing missing-proposal reading after candidate lock, excluded from totals. F07 kept the justified stop verbatim. Both ordinary and local replaced it with six speculative scenarios. See stop-*.out. No post-validation tuning.

## Evidence and limits

- [Protocol](plan.md) and sources at 89a0e245. Baseline and runner at 9b89f10b, identical harness to d1b9a7c9. Frozen controls and sealed drafts at 2d494758. The map draft was deliberately replaced before testing as specified in eval.mjs. Its unmodified generation remains in sealed.out. The validation author knew the prompts. Drafts and paired outcomes were withheld during development. Small synthetic sample, one generator and single greedy trials.
- Development commits 4941859b (local), 0928221c (source), e5488c76 (state). Candidate locked at a41f6309, identical runtime to local. Baseline runs used an isolated baseline tree. Supplement runner 6371e839 used with baseline and locked runtimes. The log commit identifies tested code. All versions left the original evaluator, semantics of verdicts, prompts, intent, six-option cap and generation untouched.
- Node 24.24.0, node-llama-cpp 3.22.4 external to project. Qwen and Gemma hashes matched [historical files](../h01-v2-results.md). One cleared sequence, 2048 context, batch 128, three CPU threads, greedy seed 42. Qwen limit 640 with inputId prefill, Gemma limit 64. Hardware and batching can affect outputs. Startup had 0 starts, 12 unstarted. Interrupted paging pilot had 1 completion, 4 starts without results and 7 unstarted. Both excluded.
- Gemma independently saw source and anonymous scenario meaning or stop only. Identical answers shared one vote. It disagreed on 9/26 unique dev and 8/21 final responses. Author scored content by anonymous hash before reviewing arm maps, with draft knowledge and possible recognition of outputs. Only Gemma was independent. It was permissive, including on invented subjects. Disagreements were retained. No human adjudication.
- [Results](results.json) maps each case in source order to a key in the corresponding blind and grades files. Grade array order is fidelity, relevant set, relevant rows, distinct useful, unnecessary change, invented restriction, unjustified narrowing, unwarranted stop, rationale. An unnecessary change includes gratuitous rewording of an existing sound option. Extra rows receive no duplicate credit.
- EJJ evidence scope follows Foundations 00-engineering-foundations.md (6adc9b26, S01.2 and S02.1) and 04-evidence-driven-evaluation.md (ba670196, F04.1–4). The tested change was optional revision language only. No inference dependency was added to the runtime.

## Verification

From repository root run `npm ci`, `node tests/one-circle/f09/replay.mjs` and `npm test`. Replay checks 158 completed calls across 14 scored or supplemental runs, plan order, unique IDs, matching output statuses and commits, parsed replies, source binding and blind keys. Each .jsonl progress file pairs with the same stem .out. Inspect one with `node tools/progress.mjs tests/one-circle/f09/final-local.jsonl`. Use the tested revisions above to reproduce prompts, since branch tip restores the original behavior.

Focused tests (f09, h01, h01-audit, matched, progress, f07) passed 28/28. Full tests passed 300/300. Standalone historical h01-score.mjs and h01-v2-score.mjs still exit 1 on their original unmet objectives. Passing replay verifies the evidence, not acceptance.
