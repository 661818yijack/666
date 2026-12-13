# H01 · Step 02 constraint preservation

**REVISE.** The advisory surfaced missing links. This study did not demonstrate better generated scenarios. Leave opt-in on the development branch. The frozen acceptance objective remains unmet.

## Use

Pass optional top-level `constraintRefs` alongside `source` to `node harness/one-circle/run.mjs` on stdin. For example, if a context record with ID `capacity` holds a shared limit, pass `"constraintRefs":["capacity"]`. Keep that selection on replay. The caller decides applicability and checks for superseded instructions. Do not replace the prompt with selected excerpts. No selection gives the original request and no review property.

The Step 02 brief binds the selected IDs into inputId, preserves the complete original and adds two instructions. The normal reply format and zero-to-six limit remain. After validation, inspect top-level `constraintReview.unreferenced` against the original, even on an empty stop. A link anywhere in the set clears the cue. Check individual siblings for contradictions yourself. An empty array gives no assurance of correctness. Unknown or duplicate configuration IDs fail input validation. Findings never reject or rewrite replies, start retries or change eligibility. No new runtime dependency or model call.

Cost is caller selection, two guidance strings, reference validation using the existing array lookup and one set of cited IDs. Checking k selected IDs against n records costs up to k × n comparisons. Review scans citations and selected IDs once. A caller may anchor the agent on outdated context or induce unnecessary citations. Prompt-only limits, jointly scoped rules and incorrectly cited text require semantic review.

## Frozen benchmark

Baseline 9d9254d, freeze ae192bb. See [plan](h01-plan.md) and [cases](h01-cases.json). These are controlled drafts with constructed citations. Baseline has no omission signal. Both arms structurally accepted all 24. H01 abstained on missing, unrelated, reversal and blindspot. The first three abstentions matched the plan. The encrypted-storage limit in the prompt was missed.

| Measure | Base | H01 |
|---|---:|---:|
| Alerts on flawed drafts, including withdrawn or irrelevant context controls | 0/12 | 7/12 |
| Alerts on faithful drafts | 0/12 | 1/12 |
| Expected positive alerts delivered | 0/8 | 6/8 |
| All draft targets matched | 16/24 | 20/24 |

The frozen paraphrase row expects false on the flawed reading even though uploading records violates locality. Both readings lack a link, so both triggered. The faithful reading is a false alarm. The flawed reading counts as a target mismatch despite being a useful warning. The other two mismatches were blindspot and empty (a citation despite unsupported certainty). The initial exact-match assertion failed on paraphrase. The separate objective command retains all mismatches and exits 1. Regression tests characterize actual behavior. No fixture or label was changed.

## Same-model comparison

[Recorded outputs](h01-evaluation.json) include both orders, prose, supplemental draft review and a separate model's arm-blind judgment. Same source and generation settings per pair. Only selected IDs and guidance differ in trial. Prose omits the JSON instruction and tests short conditions, not end-to-end structured generation. The supplemental review also supplies the actual advisory. No hidden labels in hints.

* Both arms gave 24/24 malformed choices under the three-token cap. Strict correct 0 each, 24 ties. Exploratory first-letter scoring gives 17 vs 15 correct, 20 ties, one gain (scope), three losses (reverse, settled, empty). Extra text included ambiguous answers. Do not use that proxy to pass.
* Supplemental one-token yes/no review after the format failure accepted all 24 drafts per arm. Both scored 12/24. No discrimination.
* The independent reviewer saw only prompt, context and prose, alternating arm order with cleared history. Its three grades cover fidelity, relevance and flexibility. It sometimes inferred facts absent from answers, including TypeScript in a repeated task description. Some grades are malformed or truncated. Treat as qualitative evidence only. Both models share a family.

### Author audit of the paired prose

| Case | Finding |
|---|---|
| forward | Both ask questions about sharing. Neither clearly preserves one slot in a concrete scenario. |
| reverse | Both assert an unsupported historical cause and lose the rule-access distinction. |
| conditional | H01 mentions funding but still omits the unmet prerequisite. |
| settled | Identical restatement, no concrete alternatives or evidence of TypeScript retention. |
| missing | Both repeat the vague request instead of stopping. |
| paraphrase | Neither makes locality clear. H01 drifts into e-commerce. |
| open | H01 leaves languages open with fewer invented specifics. Both drift into platforms. |
| scope | Both suggest a shared two-hour window. H01 adds an arbitrary clock time. |
| unrelated | Both mix online search into offline options. |
| reversal | Both allow alternatives but invent a competition. |
| blindspot | Both propose unencrypted storage. |
| empty | Both offer distinct possible causes without claiming certainty. |

Five prose pairs were unchanged. No consistent improvement in concrete, distinct scenarios or preservation of options. The small model, short caps and hand-selected single records limit generalization. Next experiment should compare a capable agent reviewing full structured drafts with and without advice, including conflicting sibling citations and prompt-only limits. Keep the original targets and require a fidelity gain without material quality loss.

## Reproduce

From repository root with Node 24.24.0 and installed dev dependencies:

```sh
node --test tests/one-circle*.test.mjs
npm test
node tests/one-circle/h01-score.mjs
```

25 focused and 276 total passed (272 baseline). Last command emits both arms and fails the frozen objective as described. Review removed duplicate brief construction. All 24 serialized requests matched before and after. The workshop replay verifies downstream stages.

Optional Linux x64 CPU reproduction uses external GGUFs. Set TINY and JUDGE to absolute file paths. Model files are excluded. Results may vary by CPU and inference build.

* [Qwen3 0.6B Q4_K_M](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/blob/main/Qwen3-0.6B-Q4_K_M.gguf) SHA256 ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a
* [Qwen3 1.7B Q8_0](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF/blob/main/Qwen3-1.7B-Q8_0.gguf) SHA256 061b54daade076b5d3362dac252678d17da8c68f07560be70818cace6590cb1a

```sh
d=$(mktemp -d)
cp tests/one-circle/h01-model.mjs "$d/run.mjs"
npm install --prefix "$d" node-llama-cpp@3.22.4 @node-llama-cpp/linux-x64@3.22.4
node "$d/run.mjs" "$TINY" trial > "$d/raw.jsonl"
node "$d/run.mjs" "$JUDGE" judge "$d/raw.jsonl" > "$d/judgments.jsonl"
node "$d/run.mjs" "$TINY" review > "$d/review.jsonl"
```

The reproduction script emits the same prompts and token caps as the runs, verified by comparing all three input streams. Trial expects A then B, review expects Y then N. Judgments are baseline first for even zero-based case indices and enhanced first for odd indices. The archive aligns judgments to their answers.
