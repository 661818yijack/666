# F07 · Prompt-only review

**Keep the seventh revision as an advisory improvement on this benchmark.** The first attempt failed. The passing revision was selected after reviewing earlier failures. The two new correct answers were recognition of compliant encrypted alternatives and acceptance of a justified wait for unavailable estimates. No correct baseline verdict was lost. Neither this result nor the independent reviewer proves generalization or improved scenario generation.

| Run | Original /4 | New /20 | Missed /12 | False alarms /12 | Accepted faithful /12 |
|---|---:|---:|---:|---:|---:|
| Restored | 2 | 14 | 1 | 7 | 5 |
| First | 2 | 13 | 5 | 4 | 8 |
| Second | 2 | 15 | 0 | 7 | 5 |
| Third | 3 | 14 | 2 | 5 | 7 |
| Fourth | 1 | 14 | 2 | 7 | 5 |
| Fifth | 3 | 15 | 2 | 4 | 8 |
| Sixth | 2 | 16 | 0 | 6 | 6 |
| Seventh | 3 | 15 | 1 | 5 | 7 |
| Independent | 3 | 16 | 2 | 3 | 9 |

The sixth version detected all 12 violations but failed to improve the original cohort. The seventh preserves every baseline detection. It still accepts an unconfirmed cancellation and rejects faithful readings about printed handouts, fees, the missing proposal, the unidentified item and open carrier choice. Seven trials on the same small sample risk overfitting. Test a fresh blind set before broader adoption.

Only advisory guidance changes at runtime. If the source has no context records and Skill 01 returned a null WHAT, the review distinguishes a justified information gap from invented specifics. For other no-context sources it emphasizes that a restriction can admit multiple compliant possibilities. No keyword detection or automatic approval, no mandatory inference, and no edits to generation or the revision instruction. Mixed sources with context stay on the restored path. A prompt-only restriction accompanied by unrelated context is therefore outside this change.

## Experiment

[Protocol](../f07-plan.md) frozen at 7860b16. The original ZIP's Git bundle was unpacked against 5d72aed. The restored commit bc58da0 and GitHub 9575baf have the identical Git tree a2a4400d6adb62ee13074ad45457d1ba1424cb00. The bundled diff matched experiment.patch byte for byte. Its original candidate log and output replayed as 38/44 overall, 2/4 without context. The original evidence and tests were left unchanged.

Each paired Gemma run used the same 12 full sources, two opposite readings per source, model file, chat template, 12 isolated sequences, three CPU threads, 1024 context, greedy temperature 0, seed 42, 36 output tokens, restored classifier and identical ordering. Only semantic guidance changed. The two original prompt-only cases kept their positions. Frozen new cases occupied the other ten slots. No context was fabricated. The author reviewed the errors between iterations. The new cases were unseen initially, then became development data. Results from later runs are not held-out estimates.

Each .jsonl progress plan records the actual local Git commit at launch. GitHub was populated via tree commits. Local commit IDs differ from the pushed IDs because the connector recreated commits with different metadata. Trees were compared at each push. The archived .out files are the corresponding model responses, one per line. The .jsonl files record attempt status only. Tokenizer load reported the end-token control-type override on both model files.

| Files | Local HEAD | GitHub (same tree) | Change |
|---|---|---|---|
| before | fe507f7 | 34e5150 | Restored guidance |
| after | ef7d48e | 457264d | Prompt compatibility |
| independent | ef7d48e | 457264d | Blind second model |
| second | 49738e5 | 474ef93 | Original checks plus scope and evidence |
| third | efc6f58 | 9ec7b9b | Separate missing target from known goal |
| fourth | bf1b883 | b45b0ad | Separate feasibility from fidelity |
| fifth | a6168d9 | cb11418 | Property versus count and missing evidence |
| sixth | 867bc84 | 2bc579a | Map recognition of information gaps to consistent readings |
| seventh and full | 71f23e3 | c015297 | Preserve the gap check and clarify property limits |
| historical | 4c944ba | ZIP | Original candidate log and grades supplied with the bundle |

## Verification

The new full 44-reading Gemma run improved from 38 to 39 correct against the archived candidate. Both detected 22/22 violations, with false alarms falling from six to five. Citation flips remained two. All 40 context-backed review objects matched the restored version exactly, and their verdicts did not change. The full matrix overlaps the original four prompt-only readings. It is not an extra holdout.

All 260 new calls across ten runs have matching progress results, with no skipped, missing or malformed responses. The independent Qwen run was separate and did not see the implementation. Node 24.24.0 passed 45 focused tests and 296 total. Both old acceptance commands (h01-score.mjs and h01-v2-score.mjs) still return 1 with byte-identical output to h01.txt and h01-v2.txt in the supplied ZIP. The F07 score command passes. This is a classification fix only.

## Independent semantic check

Qwen3 4B Instruct 2507 received only the original message and proposed reading with an independent question. It saw no answer keys, case IDs, implementation guidance, primary grades or variant identities. It scored 19/24 against the frozen labels, missing the fee timing and the invented subscription, and rejecting the faithful missing-proposal, missing-item and printed-format readings. The original prompt in the missing case does suggest permission, but it supplies no proposal or identified deployment. A justified stop must remain available. The second model is a cross-check, not ground truth.

## Reproduce

Use Node 24.24.0, the repository dev dependencies and the exact external GGUF files identified by SHA256 in [the previous report](../h01-v2-results.md). Set GEMMA and QWEN to absolute model paths. With a clean checkout of each listed revision, run from the root. Choose a new output name for every run. No inference dependency is installed in the project.

```sh
d=$(mktemp -d)
npm install --prefix "$d" node-llama-cpp@3.22.4 @node-llama-cpp/linux-x64@3.22.4
cp tests/one-circle/h01-v2-model.mjs "$d/run.mjs"
H01_PROGRESS_FILE="$d/progress.jsonl" node "$d/run.mjs" "$GEMMA" matrix guided f07 > "$d/results.out"
node tools/progress.mjs "$d/progress.jsonl"
H01_PROGRESS_FILE="$d/blind.jsonl" node "$d/run.mjs" "$QWEN" matrix guided f07 independent > "$d/blind.out"
```

For the full matrix, use the Gemma command without the final f07 argument. The final branch can replay archived scores without a model. Use the filenames in the table as the optional argument to compare an iteration to before. Incomplete logs, duplicate outputs, unknown keys and inconsistencies with progress status fail replay. The labels measure single-condition fidelity. Faithful acceptance measures tolerance of legitimate alternatives, not the number or quality of scenarios a model would generate.


```sh
node tests/one-circle/f07-score.mjs
node tests/one-circle/h01-matched-score.mjs tests/one-circle/f07/historical.jsonl tests/one-circle/f07/historical.out
node tests/one-circle/h01-matched-score.mjs tests/one-circle/f07/full.jsonl tests/one-circle/f07/full.out
node --test tests/one-circle*.test.mjs
npm test
```
