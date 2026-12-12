---
format_version: 1
id: s666.plan.s04-6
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
# 666 · Stage 4.6 · Compare both algorithms

12 December 2026 · Both variants selected · Live trial pending

Keep both algorithms. Can the compact version preserve the full version’s decisions and explanations while using fewer review calls?

| Variant | How it handles a proposal |
| --- | --- |
| [Full recursive algorithm](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/docs/research/666-direction-review.md) | Keep the detailed reason and destination for each relationship, including a different parent or a new objective. |
| [Compact algorithm](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/docs/research/666-compact.md) | Review up to six siblings together. Return advance, attach or hold with the reason. Only advance adds a level. |

Both use LLM direction review before deterministic evaluation. Keep separate logs. A decision in one variant cannot change the other’s input.

## What we already know

The [saved full study](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/tests/research/direction-review.json) recorded 12 advances, 2 holds and 10 other decisions. Those ten comprise six opposite directions, one competing explanation, one check, one repeat and one new objective. The [compact replay](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/tests/explore.test.mjs) matched the grouped action for all 24 IDs with each saved reader separately. The cost example stopped at three links.

This checks compatibility on known examples. It leaves live accuracy, placement and cost open. The full study provides a reference trace. Its original two shuffled batches do not measure the cost of reviewing one link at a time.

## Proposed paired trial

1. Freeze new examples for six tasks. Cover a forward build decision, a reverse diagnosis, a competing cause, a change of objective, a settled choice and a missing instruction. Prepare expected parents, actions and stop reasons independently before collection. Include mixed siblings and at least one dependent child in each direction.
2. Use the same questions, evidence, proposal IDs, ordering, model settings, verifier and resource ceilings. Keep the six-element, six-alternative-per-parent and six-level limits. Register each proposal before sending. Test the live response format against the [Stage 4.5 failure](https://github.com/661818yijack/666/blob/1f7ab98e2a092790cad2b12968b22a0d3598a4e5/docs/research/s04-5-results.md) first.
3. Compare review grouping. Use one review per candidate in both variants. Send candidates separately for Full and together by parent for Compact. Alternate which runs first. Compare the reviews on identical inputs before applying either routing policy.
4. Compare routing separately. Feed the same recorded review to both policies. Check the action, intended destination, state, depth and reason by ID. A competing cause and a diagnostic check both map to attach but need different handling. Verify a runnable Full policy before reporting a live comparison of both algorithms.
5. Trace every branch. Record the first difference, old and new values, missing evidence and failures. A child that never ran needs its own explanation. Keep a failed call separate from a justified stop.
6. Report valid links lost, invalid links admitted, placement errors and stop errors alongside calls, elapsed time and available token counts. Compare against the independent labels. Agreement between algorithms alone cannot establish correctness.

## Decision after the trial

Prefer Compact for tasks where it preserves correct decisions and destinations at lower measured effort. Retain Full where its extra distinctions prevent a demonstrated mistake. If the evidence is mixed, report the uncertainty by task. Leave Stage 5 and the original answer pairs untouched.
