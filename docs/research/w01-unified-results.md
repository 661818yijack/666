# W01 · Can one scenario record match B?

12 December 2026 · Research only · Decision pending EJ

**Yes for the frozen issue replay.** Independent calculation matched every decoded probability and monthly order. No improvement in prediction or selection was observed. The record saved 289 bytes across a year. Both formats needed reader checks to reject inconsistent evidence.

## Measurements

| Measure | B | Unified |
|---|---:|---:|
| Opening Brier, 12,960 observations | 0.2236892233 | 0.2236892233 |
| Conditional Brier, 8,739 observations | 0.1207742185 | 0.1207742185 |
| Capped issue-days captured by top two | 41.566672% | 41.566672% |
| Compact UTF-8 JSON bytes across 12 months | 102,415 | 102,126 |
| Valid monthly sets accepted by both validation layers | 13/13 | 13/13 |
| Invalid sets rejected by schema alone | 3/10 | 3/10 |
| Invalid sets rejected with reader checks | 10/10 | 10/10 |

All 432 step weights and 432 decoded path products matched exactly. B also stores a direct cumulative estimate. Its difference from the product was zero in 413 cells and at most 5.56 × 10⁻¹⁷ in the other 19. All 12 complete orders agreed. Score and coverage differences were below 2 × 10⁻¹⁶. Absolute and relative gains were zero to reported precision.

Each format accepted 12 observed bundles and one synthetic zero followed by unknown. Schema alone rejected negative counts, out-of-range weight and missing reason. It missed self-parent, reversed interval, impossible count, inconsistent weight, missing parent target, unknown with support and zero without support. The same semantic checks caught all seven. These selected cases measure specific behavior, not general detection rates.

Unified was smaller in nine months and larger in three. The 0.28% aggregate reduction excludes 225,715 shared data bytes per design, code and logs. Both use JSON.stringify with identical evidence and shared monthly metadata. Replacing repeated project names with numeric indices would change the contract. That sensitivity result is outside the comparison.

## Evidence and review

The [comparison plan](w01-unified-plan.md) applies the [original plan](w01-plan.md) and [protocol](../../tests/w01/protocol.json). The [profile](w01-unified-spec.md) and [schema](../../tests/w01/unified.schema.json) reconstruct one interpretation of the proposal. The [implementation and test cases](../../tests/w01/experiment.py) verify the [manifest](../../tests/w01/inputs.json), reproduce [B](../../tests/w01/results.json) byte for byte and compute the unified records from timestamps.

- [Unified bundles](../../tests/w01/unified.json), [paired probabilities and changes](../../tests/w01/comparison.json) and [monthly orders](../../tests/w01/rankings.json)
- [Validation cases and outcomes](../../tests/w01/validation.json), [measurements](../../tests/w01/summary.json) and [execution log](../../tests/w01/run.log)
- [Independent audit](../../tests/w01/audit.py), [audit results](../../tests/w01/audit.json) and [reproduction instructions](../../tests/w01/README.md)

The separate audit uses integer seconds and rational loss. Its first draft incorrectly divided weighted counts by 180. The correct denominator is 5 × 30 + 150 = 300. After correction all comparisons passed without changes to experiment outputs.

## Recommendation and limits

Keep unified as a candidate. Removing redundant fields requires path traversal, inherited evidence and aligned vectors. The early-month sample and snapshot closure timestamps limit generalization. W01 covers a fixed forward chain with implicit closure leaves. It does not establish behavior for arbitrary trees, other evidence types, or human decision quality. Adoption and Stage 5 remain open.
