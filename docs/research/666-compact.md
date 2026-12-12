---
format_version: 1
id: s666.research.compact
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
# 666 · One rule for adding a level

12 December 2026 · Alternative algorithm · [Reference code](https://github.com/661818yijack/666/blob/main/tests/research/explore.mjs)

Review up to six possibilities together for each parent. Which ones follow directly from it or explain it?

## The loop

1. Review. The LLM names the relationship and gives a short reason for each candidate ID. Forward search expects a consequence. Reverse search expects a possible cause.
2. Decide. A deterministic function checks the review, the proposed change and the applicable rule. Log the parent, candidate, direction, outcome, state and reason.
3. Repeat. Process only the accepted children at the next level. Finish all siblings first.

| Decision | When | Depth |
| --- | --- | --- |
| Advance | Direction matches, the state is new on this path and an independent rule confirms the change. | +1 |
| Attach | A check, competing explanation, repeat, opposite direction or new question belongs elsewhere. Keep a reference for review. | Unchanged |
| Hold | Evidence is missing, a rule fails or the review is invalid. Preserve the reason. | Unchanged |

A held candidate leaves its siblings eligible. A proposed sibling needs a fresh review under its intended parent. In reverse search, test a proposed cause by applying the rule forward. A match shows that the cause could explain the observation. Its actual occurrence still needs evidence.

## Boundaries

Start at zero. Select up to six elements per stage. Use six alternatives per parent for this variant. Stop at six links. Mark overflow for a linked stage. Keep hypothetical paths explicitly conditional on their assumptions.

The reference function handles one objective with prepared proposals and a shared budget of six review batches by default. Use stable state identifiers within one scenario. The caller supplies the reviewer and domain rules, selects the elements and opens any continuation. No proposals or an exhausted budget leaves an explanation in the log.

## Replay

The [tests](https://github.com/661818yijack/666/blob/main/tests/explore.test.mjs) replayed each saved reader separately on the [same 24 proposals](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/tests/research/direction-review.json). Each produced 12 advances, 10 attachments and 2 holds. Both six-link paths reached the limit. In the cost example, RM62 required review. The prediction of approval within an hour stayed at depth three because no timing rule supported it.

Run `node --test tests/explore.test.mjs` from the repository root. This checks routing on stored reviews. Live accuracy, latency and cost remain open.
