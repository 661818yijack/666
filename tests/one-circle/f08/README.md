# H01 F08 · False alarms in semantic review

**REVISE. The locked candidate failed reserved validation. Keep it experimental.** False alarms fell but a previously detected violation was cleared. No runtime or scoring edits followed validation.

| Cohort | False alarms | Missed violations | Accuracy | Faithful accepted |
|---|---:|---:|---:|---:|
| Historical | 5 → 4 of 22 | 0 → 0 of 22 | 39 → 40 of 44 | 17 → 18 of 22 |
| F07 | 5 → 3 of 12 | 1 → 1 of 12 | 18 → 20 of 24 | 7 → 9 of 12 |
| New development | 7 → 4 of 9 | 0 → 0 of 9 | 11 → 14 of 18 | 2 → 5 of 9 |
| Reserved | 9 → 4 of 19 | 1 → 2 of 19 | 28 → 32 of 38 | 10 → 15 of 19 |

In validation:v02:true:false, the baseline correctly recognized that one $80 budget covered both riders. Both follow-up judgments incorrectly accepted $80 **per rider**. The uncited version remained flagged. This is a material failure. The unchanged miss involved renaming a product during translation. The five improvements were two conditional readings, two vegetarian menu readings and one material alternative. Citation-sensitive changes rose from zero to two on validation. No faithful reading previously accepted was rejected. This is limited evidence of interpretation flexibility, not evidence about free generation.

Independent Qwen scored 36/38 with two false alarms and zero missed violations. It rejected the per-rider claim. It was not used to change scores or tune the candidate. Repeating the same model can repeat the same mistake. Use a new reserved set for future comparisons.

Validation used 38 shared primary calls, 27 rechecks, 14 confirmations and 38 independent judgments. That is 79 candidate calls versus 38 baseline calls, with no automatic model calls in the runtime. Across all 11 logged runs, 449/449 attempts had valid matching results. Node 24.24.0 passed 52 focused and 303 total regression tests. The F07 score replay passed. Both legacy H01 acceptance commands still returned 1 with byte-identical outputs to the supplied H01 archive. The F08 development command returns 0 and validation returns 1.

## What changes

F08 adds an optional review of an existing warning. It preserves the initial assessment, all input records, the Step 02 format and the subsequent workflow. It never calls a model or rewrites a scenario. No recheck means the original warning stays active. An initial false negative cannot be recovered through this path.

With constraintAudit enabled and findings supplied, look at constraintReview.semantic.recheck. Use the guidance with the complete source and draft. If the agent considers the reading consistent, use confirmation as a separate check against the original. Treat the quoted text as data. Include the original draft for all judgments, especially with several targets. The confirmation highlights conditions, which do not represent the entire scenario.

Return the optional recheck alongside reviewId and findings in constraintAssessment. For example, after two explicit judgments:

```json
{
  "id": "<copy semantic.recheck.id>",
  "decisions": [{
    "target": "s1",
    "verdict": "consistent",
    "reason": "The use of different words leaves the constraint intact.",
    "confirmation": {
      "verdict": "consistent",
      "reason": "The proposed allocation stays inside the shared total."
    }
  }]
}
```

The decision may also be uphold or unsure. Omitted, unconfirmed and uncertain decisions preserve warnings. A changed source, draft or warning invalidates stale decisions. A null target identifies a stop. If WHAT is unresolved and a scenario is offered, the initial warning remains visible because a second opinion cannot supply the user's missing target. This conservative choice can preserve false alarms. The original finding and decisions remain inspectable. The code checks binding and structure only. It cannot authenticate a judge or establish that its reasons are true.

## Experiment

Protocol and sets frozen at 91ccebc before implementation. The original 44 readings and F07's 24 include overlap. Counts refer to readings, not unique user tasks. Six new development cases contributed 18 readings. Validation was authored before development and reserved until commit 3543ed6 locked runtime and scoring. It is a small internal evaluation, not an external benchmark.

The unchanged baseline judgment was shared between arms, with identical source, draft, matrix question, model and decoding. In the enhanced arm, only warnings were reconsidered. Only proposed clearances received a confirmation. Accepted readings remain untouched by design. Any candidate that lost a prior correct verdict or added misses failed. Classification used the existing first YES/NO parser, with malformed grades failing the gate. Correct labels can still have poor explanations. The comparison measures an extra review opportunity with extra inference cost, not a cost-matched single call.

Historical matrix / F07 / extra development results below show false alarms followed by misses. Development used the same data across trials. A clearance without a confirmation was tested in the first three experiments only.

| Trial | Matrix | F07 | Extra | Outcome |
|---|---:|---:|---:|---|
| Baseline | 5/0 | 5/1 | 7/0 | Reference |
| check1 | 5/0 | 5/1 | 7/0 | No corrections |
| check2 | 2/5 | 2/5 | 1/2 | Lost detections |
| check3 | 5/2 | 4/3 | 7/1 | Lost detections |
| check2 + confirm | 5/0 | 5/1 | 7/0 | No corrections |
| check2 + confirm2 | 4/1 | 3/2 | 3/1 | Lost detections |
| check2 + confirm3 before target guard | 4/1 | 3/2 | 4/0 | Cleared invented approval |
| Locked candidate | 4/0 | 3/1 | 4/0 | Passed development |

The last two rows replay exactly the same judgments. The only subsequent change was retaining the warning on a concrete scenario with unresolved intent. Development prompt hashes were verified against the locked implementation. The correction included a possible explanation, two legitimate prompt-only alternatives and three extra development readings. Citation-sensitive differences fell from two to one in the matrix, stayed at zero for F07 and rose from zero to one on extra development. No previously accepted reading was rejected.

## Evidence and reproduction

Each run has a plan/start/result log (.jsonl), verdicts (.out) and a manifest (.json) in runs/. Run-specific attempt IDs and SHA-256 digests tie each output to its own log, model, source, settings and preceding run. The verifier rejects swaps, partial runs and duplicate keys. Digests detect mismatches, not malicious rewriting of an entire manifest. Local commit IDs differ from GitHub IDs because the connector created commits from identical Git trees. The tree in each manifest was matched against the pushed tree.

| Run | Local | GitHub |
|---|---|---|
| base | d7cd299 | 28f69b5 |
| check1 | 72b22e2 | 49612b4 |
| check2 | b480945 | de65cc7 |
| check3 | 7f29b44 | c1d0d46 |
| confirm | 217ff6c | 3a11771 |
| confirm2 | 503f284 | fa69e50 |
| confirm3 | c393f80 | 37a84d0 |
| holdout, review, final, blind | dbfdba4 | 3543ed6 |

From repository root:

```sh
node tests/one-circle/f08/score.mjs development base check2 confirm3
node tests/one-circle/f08/score.mjs validation holdout review final
node --test tests/one-circle*.test.mjs
npm test
```

Use a clean checkout at 3543ed6 to reproduce the selected prompts. The optional model runner uses the same [two external weights](../h01-v2-results.md) as H01. protocol.mjs records the exact hashes. Linux x64 CPU, Node 24.24.0, three threads, 12 isolated sequences, fresh histories, seed 42, temperature zero, 1024 context and 36 generated tokens. The loader reported an end-token type override on both weights. Exact decoding can vary with hardware. Set GEMMA and QWEN to the respective absolute GGUF paths.

```sh
d=$(mktemp -d)
npm install --prefix "$d" node-llama-cpp@3.22.4 @node-llama-cpp/linux-x64@3.22.4
cp tests/one-circle/f08/run.mjs "$d/run.mjs"
node "$d/run.mjs" "$GEMMA" validation base "$d/holdout"
node "$d/run.mjs" "$GEMMA" validation review "$d/review" "$d/holdout"
node "$d/run.mjs" "$GEMMA" validation confirm "$d/final" "$d/holdout" "$d/review"
node "$d/run.mjs" "$QWEN" validation independent "$d/blind"
```

For development use development instead of validation and a fresh output directory. Do not mix new outputs with archived manifests. The independent Qwen reviewer receives the source and reading without either arm's decisions or expected label.
