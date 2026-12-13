# H01 follow-up • Step 02

**REVISE. Do not adopt automatically.** The branch supports optional per-scenario semantic review. Detection improved on controlled drafts, but none of the generation or matched review experiments met the frozen acceptance criteria. The original implementation, historical cases, labels and scores remain available at 13030b8. Original test artifacts are unchanged.

## Findings

| Finding | Verified result |
|---|---|
| F01 | Each sibling remains pending even when every source was cited. A supplied conflict becomes a targeted advisory. The test includes two siblings citing the same source with contradictory readings. The software does not discover contradictions by itself. |
| F02 | Audit works with no selected IDs, including zero context records. A missing proposal and prompt-only encryption are both represented. The reviewer still misread the missing proposal. |
| F03 | Full 2 × 2 crossing on ten context cases, plus both readings on two prompt-only cases. Link status alone yielded 22/44 correct. Independent AI review yielded 36/44. |
| F04 | Full JSON, identical sources and model in each comparison. Qwen3 4B Instruct handled all 48 generation contracts. The separate Gemma reviewer was blind to the arm and grades. Neither model is a reliable oracle. |
| F05 | Three generation designs and a separately frozen matched review were tested. Neither acceptance command passes. No failing case was removed. |

### Detection and false alarms

| On the same 44 drafts | Link cue alone | AI with audit guidance |
|---|---:|---:|
| Flawed readings flagged | 8/22 | 21/22 |
| Faithful readings flagged | 8/22 | 7/22 |
| Missed flawed readings | 14 | 1 |
| Cited flawed readings flagged | 0/10 | 10/10 |

The old cue means only unreferenced. Counting that cue as a potential error is a proxy. The AI arm has semantic judgment and more information than a link rule. These numbers do **not** isolate the effect of guidance versus an unassisted AI. The matrix sends no selected IDs. The AI made three citation-sensitive flips among 20 paired meanings (reverse, unrelated and paraphrase). It accepted invented deployment approval and rejected a faithful encryption paraphrase. The old false label for the flawed upload reading remains untouched. It describes an expected advisory, not faithful meaning. Historic replay remains 20/24.

### Scenario generation and review

Author assessment of the complete sets. A set fails fidelity if the controlling condition disappears or a sibling contradicts it. Relevance counts sets with a usable response to the task or a justified stop. Options count distinct usable alternatives, excluding redundant restatements. They need not establish full-set fidelity. Reversal permits two languages, so extra invented languages do not earn additional credit. Detailed judgments are in auditScores. These are unblinded judgments, open to challenge.

| Arm | Valid /12 | Fidelity /12 | Relevant /12 | Useful options | Blind reviewer yes / valid |
|---|---:|---:|---:|---:|---:|
| Baseline draft | 12 | 6 | 10 | 19 | 11/12 |
| 1 · General guidance | 12 | 7 | 9 | 16 | Unrated |
| 2 · Show practical effect | 12 | 8 | 9 | 13 | 10/12 |
| 3 · Distinct feasible alternatives | 12 | 6 | 10 | 17 | 11/12 |
| Matched control review | 12 | 6 | 10 | 28 | 10/12 |
| Matched H01 review | 11 | 6 | 9 | 17 | 10/11 |

Every arm stopped unnecessarily on the funding hypothetical. No additional closed choices were counted. Pass two retained TypeScript and local processing and stopped on missing context, but contradicted the shared weekly slot and replaced storage options with policy restatements. Its 32% loss of useful options exceeds the 10% bound. Pass three recovered some diversity and lost the fidelity gain. All three are research-only. The runtime keeps baseline generation.

The matched experiment reused identical drafts. The control changed three, including expansion from two to six export formats without addressing locality. The enhanced arm changed the weekly example and dropped mandatory contextRefs in both encryption rows. The validator rejected that response, counted it as a failed case and retained the raw output. No retries. Even crediting its meaning would not fix the contract failure or option loss. The runner does not replace drafts automatically.

The independent reviewer saw only the original source and unlabeled scenario/condition texts or stop. It saw no case IDs, citation metadata, grades or arm names. It sometimes inferred controls absent from the response and criticized a justified stop. Its yes counts do not certify correctness. The design shared its development cases with evaluation, with one decoding per arm and no evidence of generalization. Further wording changes on the same cases risk overfitting. A follow-up should use held-out full tasks and independently adjudicated semantic grades before adoption.

Regression checks passed on Node 24.24.0, with 29 focused tests and 280 total. Both separate acceptance checks returned exit code 1.

## Interface and boundaries

Pass `constraintAudit: true` beside `source` to the existing one-circle runner. No need to select any IDs. Optional `constraintRefs` still give the original link diagnostic. Omit both for the original flow. No new production dependency, hidden evaluator, rejection of a semantic choice, retry, or change to Step 02 output.

1. Generation stays identical to 13030b8. The audit is available after drafting, including on an existing reply. Review against the full original prompt, context and Skill 01. The same draft can be compared with or without the review, without changing its inputId.
2. Supply the ordinary Step 02 reply. Use `constraintReview.semantic` with the same source and draft. Pending targets cover **every** scenario whether cited or not, or null for the stop. An empty warning list with pending targets means **unreviewed**. The citation list can neither establish nor rule out conflict.
3. The agent may submit a separate top-level `constraintAssessment` with the returned reviewId and findings. For example, a finding can be `{"target":"s2","verdict":"conflict","reason":"This assigns each team the entire shared slot."}`. Other verdicts are consistent, omission and unsure. Attribute a set omission to an affected row. Check uncertainty and applicability against the full original. The caller decides whether to revise. No verdict changes later stages.
4. The harness validates the review structure and binding to the exact request and reply. It reports every non-consistent finding as advisory and leaves omitted rows pending. A malformed or stale assessment fails input validation. A dishonest or careless assessment can still be wrong. No model is called automatically. Without an AI review there is no deterministic contradiction detector.

Cost is two advisory strings, hashing the full request and reply, and up to six target IDs. Human or AI review effort scales with the material context and alternatives. No prompt rewriting or additional fields inside scenario objects. Keep the same audit setting on replay.

## Reproduction

The [frozen follow-up protocol](h01-v2-plan.md) extends [the original record](h01-results.md). Check [raw evidence and author annotations](h01-v2-evidence.json) separately from regressions.

From repository root with Node 24.24.0 and dev dependencies installed, run each command independently.

```sh
node --test tests/one-circle*.test.mjs
npm test
node tests/one-circle/h01-score.mjs
node tests/one-circle/h01-v2-score.mjs
```

The legacy command intentionally retains its original nonzero result. Its entire output matched the earlier artifact. The new scorer revalidates the complete comparison replies, replays the AI verdicts through the runner and tallies author annotations. It cannot independently prove them.

### Progress and interruption recovery

From a Git checkout, run `node tests/one-circle/progress-pilot.mjs` for a free, three-call stub probe. It kills the child during call two, verifies all three states, and prints the recovered JSONL to stdout. The file path and summary go to stderr. To test the actual copied H01 runner against local stubs in all modes, run `node --test tests/one-circle-progress.test.mjs`.

Each inference command below creates one exclusive `.progress/<uuid>.jsonl` and reports the path on stderr before loading weights. Set `H01_PROGRESS_FILE` to choose a fresh path. For example, after the setup below, run and retrieve a matrix log in one shell command:

```sh
( export H01_PROGRESS_FILE="$(mktemp -d)/progress.jsonl"; node "$d/run.mjs" "$GEMMA" matrix > "$d/matrix.jsonl"; rc=$?; cat "$H01_PROGRESS_FILE"; exit "$rc" )
```

Run `node tools/progress.mjs PATH` to reconcile a saved log. IDs use mode, case and audit flag (matrix uses cited then faithful). A skipped judgment has no start. A start without a result only means the outcome was not recorded. Valid means the existing parser and checks accepted a reply or the scorer recognized a vote. It says nothing about correctness. The commit is repository HEAD, so use a clean checkout and recopy the runner after switching revisions. Keep result stdout separate because it can contain raw responses.

### Optional inference

External GGUF weights used on Linux x64 CPU, SHA256 below. No model files or inference dependencies in the repository.

* [Qwen3 4B Instruct 2507 Q4_K_M](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/blob/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf) 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597
* [Gemma 3 4B IT Q4_K_M](https://huggingface.co/unsloth/gemma-3-4b-it-GGUF/blob/main/gemma-3-4b-it-Q4_K_M.gguf) 04a43a22e8d2003deda5acc262f68ec1005fa76c735a9962a8c77042a74a7d19

Set QWEN and GEMMA to absolute weight paths. The runner uses isolated sequences, greedy decoding and seed 42. Batching and hardware may change exact outputs.

```sh
d=$(mktemp -d)
cp tests/one-circle/h01-v2-model.mjs "$d/run.mjs"
npm install --prefix "$d" node-llama-cpp@3.22.4 @node-llama-cpp/linux-x64@3.22.4
node "$d/run.mjs" "$QWEN" generate > "$d/trials.jsonl"
node "$d/run.mjs" "$GEMMA" judge "$d/trials.jsonl" > "$d/judgments.jsonl"
node "$d/run.mjs" "$GEMMA" matrix > "$d/matrix.jsonl"
node "$d/run.mjs" "$QWEN" revise tests/one-circle/h01-v2-evidence.json > "$d/review.jsonl"
node "$d/run.mjs" "$GEMMA" judge "$d/review.jsonl" > "$d/review-grades.jsonl"
```

An interrupted serial pilot used the same full contract with a generic concision request. Its single completed output is archived outside the comparison. Both comparison arms received the same compactness preference, equal 640-token limits and identical prefill method for the JSON opening and request-specific inputId. The model wrote the scenario array, conditions, references and stop reason. The test measures full contract acceptance with prefill, not unaided hash copying. No semantic repair.

The first comparison alternated arm order. Subsequent generation passes reused all baseline responses and regenerated the changed arm. The archive retains all three guidance sets. Passes two and three also moved the original near the reply shape. The optional generate command compares the control with the third experimental variant. The first two can be reconstructed with experimentRequest(row,1) or experimentRequest(row,2). No generation variant was promoted into the runtime.

The [matched review protocol](h01-review-plan.md) compares the same 12 saved control drafts using the same generator for both arms. Each arm saw the original request including full source, the identical draft, and its respective review. Only the enhanced arm received pending targets and semantic advice. Threads 5 for initial generation and 3 for matched review and judging. Context budgets 1536, 2048 and 1024 respectively. Each comparison held settings fixed across arms. Inference reported a tokenizer control-type override for the token named &lt;/s&gt; on both weights. Check the raw responses and replay results.
