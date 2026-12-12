---
format_version: 1
id: s666.review.one-branch
kind: principle
category: testing-and-quality
severity: consider
checks:
  - enforcement: process
    effect: advisory
    verifiability: deterministic
  - enforcement: process
    effect: advisory
    verifiability: ai-judgment
---
# 666 · EXP-006 · One recorded branch

12 December 2026 · Research prototype · Decision open

**One branch reached Level 6.** The selected scenario led from an unresolved audience choice to an unexpected question about whether a second scheduling request is a retry. The chain depends on a hypothetical pending status. Neither the status nor the behavior of users was supplied by the original stories.

The [preparation revision](https://github.com/661818yijack/666/blob/d50200e71c7ddc342e9ab84cce03f821fa4ecdf1/docs/research/one-branch-prototype-plan.md) is the verified planning head from the preceding handoff. The attachment retained placeholders for the plan identifiers. The [execution differences](../../tests/onebranch/changes.md) record how the explicit instructions changed generation and probability semantics. The frozen [input](../../tests/onebranch/run/input.json) uses EXP-006 / V2 from [requests](../../tests/s02/requests.json) and the [case key](../../tests/s02/key.json). The candidate order stays fixed. This run makes no recommendation about it.

## 1. One possible workshop

At Level 0 there are three stories, two views of the audience and one workshop. In each row the first percentage estimates whether participants take the listed action. The second estimates the selected outcome conditional on taking it. The controller follows the largest positive estimate in each group. This is an exploration rule. People keep authority over all actual choices.

| Level reached | Selected action | Action | Average outcome | Conditional |
|---|---|---:|---|---:|
| [1](../../tests/onebranch/run/01.json) | Map stories to both audiences | 72% | One audience becomes a working hypothesis. The other remains plausible. | 55% |
| [2](../../tests/onebranch/run/02.json) | Write a provisional vision and reversal condition | 68% | Draft requirements for completing a scheduling task. Reopen scope if audience needs diverge. | 60% |
| [3](../../tests/onebranch/run/03.json) | Draft a completion requirement | 75% | A visible success indicator seems usable while confirmation ownership remains unclear. | 52% |
| [4](../../tests/onebranch/run/04.json) | Distinguish pending from confirmed | 66% | A placeholder for the confirming role permits a use-case walkthrough. | 54% |
| [5](../../tests/onebranch/run/05.json) | Walk through a delayed request | 71% | Someone might retry while waiting and create a duplicate. | 49% |
| [6](../../tests/onebranch/run/06.json) | Draft the retry exception | 69% | A provisional review step could let users distinguish a retry from an intentional second request. | 57% |

All six selected outcomes were Average, the provisional readiness category. At Level 5 even the largest conditional estimate was below 50%. Alternatives remain in each linked record. No sibling was expanded. [Termination](../../tests/onebranch/run/terminal.json) was the depth limit, with no claim that the workshop had concluded.

## 2. Verification

| Check | Measured result |
|---|---|
| V1 · [Deterministic suite](../../tests/onebranch/tests.log) | 34 passed, 0 failed. Includes malformed input, duplicates, missing commits, altered records, ties, recovery, budget exhaustion and non-Average selections. |
| V2 · [Recorded execution](../../tests/onebranch/run) | 6 generated requests and 6 model response submissions, 6 valid transitions, 0 repairs, 7 states including root. 13 actions and 18 outcomes retained, including 7 unselected actions and 12 unselected outcomes. |
| V3 · [Independent reconstruction](../../tests/onebranch/replay.json) | All six selections of each kind and seven states reproduced. Zero mismatches. Terminal summary matched on repeat replay without generation. |

The [controller and template generator](../../tests/onebranch/engine.py) apply the [v1 schema](../../tests/onebranch/v1.schema.json) and additional relational checks. [Offline replay](../../tests/onebranch/replay.py) separately derives rankings and children. The [test source](../../tests/onebranch/test_engine.py) and [instructions](../../tests/onebranch/README.md) identify shared helpers and adapter limitations. The implementation uses the existing case files and adapts the earlier recorder and explorer patterns. It does not invoke their trial-specific queues.

## 3. What remains uncertain

- All 31 estimates are subjective. Zero have measured frequency support. Actions can coexist. Conditional outcomes sum to 100% at each checkpoint. No path probability was calculated.
- The three stories were unavailable beyond the request. The branch assumes some audience evidence, permission to proceed provisionally, enough time and a visible pending state. The final review step relies on access to prior requests. Without that access the proposed action could be infeasible.
- The original audience dispute remains unresolved. Treating a provisional audience as settled, or a pending request as a confirmed schedule, would contradict the branch premises. No direct contradiction was found in the chosen state links. Outcome narratives are illustrative and may omit other ways to reach the same readiness class. Six middle-category selections may reflect generation bias.
- The active Work Mode model filled six successive prompts through a JSON bridge. No direct inference plugin was available. Six counts application-level submissions, not independently metered provider calls. The active session retained conversation context. No separate live model service was tested. The controller produces the prompts automatically and also supports a command adapter.
- The run demonstrates one repeatable recorded trace. String and reference checks cannot rule out paraphrased cycles, establish realistic transitions, or validate probabilities. New generation need not reproduce this branch. No comparison, preference judgment, product adoption or merge was performed.
