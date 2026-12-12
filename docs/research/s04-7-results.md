---
format_version: 1
id: s666.review.s04-7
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
# 666 · 六六六 · Stage 4.7 results

12 December 2026 · P01 · [Frozen plan](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/docs/research/s04-7-plan.md) · [Recorded proposals](https://github.com/661818yijack/666/blob/main/tests/s047/trials.jsonl) · [Scores](https://github.com/661818yijack/666/blob/main/tests/s047/results.json)

## 1. What belongs in 666?

Keep a verified partial solution available for the next proposal. Offer a similar solution as a hypothesis. Require fresh evidence for any behavior carried across from another problem. Neither resource met the rule for making it a default.

The delivery queue shows why. All four solvers passed the 87 visible checks. The direct solver needed five proposals. With both resources, one proposal sufficed. Yet all four made the same mistake. After a pause, a worker tick moved the job straight into running. The target put it back into waiting first. This one transition broke 813 of 16,384 unseen sequences in every version.

The result supports a distinction in the log. Record which behavior passed, which behavior remains unchecked and which next observation would settle it. Keep the best verified work when a question stays open.

## 2. Six tasks, four ways to start

We ran 24 fresh GPT-6 sessions. Each started with the same implementation that ignored every event. The solver received the task, the first failing example and any resources assigned to its condition. It generated each replacement table after seeing feedback. We supplied no list of candidate repairs. All conditions could keep their own improvements.

| Condition | Proposals | Passed visible suite | Passed entire unseen suite | Unseen sequences passed | Rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| D · Direct | 16 | 6 / 6 | 3 / 6 | 96,425 / 98,304 | 98.09% |
| A · Related example | 12 | 6 / 6 | 3 / 6 | 95,591 / 98,304 | 97.24% |
| P · Verified draft | 11 | 6 / 6 | 3 / 6 | 96,519 / 98,304 | 98.18% |
| B · Both | 11 | 6 / 6 | 3 / 6 | 96,742 / 98,304 | 98.41% |

Each entry below is the number of unseen sequences passed out of 16,384. Every sequence has seven events. Every intermediate state must match. Each related example differs from the target in the indicated number of cells out of 24. Every draft supplies 12 verified cells.

| Task | Rules | Differences | D | A | P | B |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| T1 · Build | Complete | 2 | 16,384 | 16,384 | 16,384 | 16,384 |
| T2 · Queue | Partial | 2 | 15,571 | 15,571 | 15,571 | 15,571 |
| T3 · Replica | Partial | 6 | 15,823 | 15,304 | 15,823 | 15,823 |
| T4 · Batch | Complete | 6 | 16,384 | 16,384 | 16,384 | 16,384 |
| T5 · Buffer | Complete | 11 | 16,384 | 16,384 | 16,384 | 16,384 |
| T6 · Checkout | Partial | 11 | 15,879 | 15,564 | 15,973 | 16,196 |

Every fully documented task passed in one proposal in every condition. Every legacy task passed the visible suite and failed at least one unseen sequence. Some legacy rules were intentionally unspecified. Multiple tables fit the information the solvers received. Documentation quality and task identity vary together, so this pattern alone cannot establish why performance differs.

For comparison, the unedited related machines passed 16,303, 14,226, 9,490, 10,212, 401 and 4,205 unseen sequences in task order. The corresponding unfinished drafts passed 10,864, 5,050, 2,187, 2,187, 409 and 4,489 with unknown cells set to ignore the event. The [input scores](https://github.com/661818yijack/666/blob/main/tests/s047/results.json) also include the common starting table.

## 3. How much did each resource help?

Compare each resource with and without the other available. A win means a higher unseen sequence count on the same task. Each resource has two comparisons per task. The unit of evidence is still six tasks.

| Resource offered | Wins | Ties | Losses | Mean change in percentage points | Proposals saved across pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Related example | 1 | 9 | 2 | −0.311 | 4 |
| Verified draft | 3 | 9 | 0 | +0.633 | 6 |

The frozen rule required at least one extra perfect result, none lost, a mean gain of at least five percentage points and more wins than losses. Neither option added a perfect result. On the three legacy cases alone, the mean changes were −0.622 points for the example and +1.266 for the draft. Both changes were zero on documented cases.

The following differences are in unseen sequences. The left two columns add the example. The right two add the draft.

| Task | A − D | B − P | P − D | B − A |
| --- | ---: | ---: | ---: | ---: |
| T1 | 0 | 0 | 0 | 0 |
| T2 | 0 | 0 | 0 | 0 |
| T3 | −519 | 0 | 0 | +519 |
| T4 | 0 | 0 | 0 | 0 |
| T5 | 0 | 0 | 0 | 0 |
| T6 | −315 | +223 | +94 | +632 |

In T3 the analogy-only solution kept the example’s timeout transition from dirty to conflict. The target stayed dirty. The verified draft supplied that cell. In T6 the draft beat direct by 94 sequences, gaining 342 and losing 248. A net gain can hide a regression on a specific behavior.

Solvers reported using a related example at least once in 6 of the 12 sessions that offered one. They reported using the draft in 11 of 12. Every draft recipient preserved the supplied cells. The table measures the effect of offering a resource. Self-reports cannot establish how the model used it. A similar mistake in two solutions is insufficient to infer copying.

## 4. What actually became deeper?

Each solver recorded a forward change, its expected effect, a risk and the resource used before evaluation. The [controller](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/tests/s047/engine.mjs) routed one candidate at a time through Compact. A deterministic test checked the failing sequence, new passes and lost passes. The solver reviewed its own proposal. The expected final digit was already visible in the feedback. Matching that digit provides little evidence of prediction skill.

All 50 proposals advanced. No retained revision lost a previously passing visible or unseen sequence within its run. No session stopped early, exhausted the budget or needed a restart. The separate preflight checks cover rejected candidates. The live sample supplies no failure-rate estimate for those branches.

The direct delivery queue run started with 39 visible passes. The following table shows why five edits count as only three linked repairs.

| Edit | Failing sequence fixed | Visible passes | Unseen passes scored later | Longest chain ending here |
| --- | --- | ---: | ---: | ---: |
| 1 | a | 74 | 9,237 | 1 |
| 2 | ac | 82 | 12,830 | 2 |
| 3 | acb | 83 | 14,098 | 3 |
| 4 | acc | 84 | 14,812 | 3 |
| 5 | abcc | 87 | 15,571 | 2 |

Event a put the job in the queue. Event c then sent it to waiting. From waiting, a tick and a second interrupt were different branches. Neither required the other. We reverted individual earlier cell edits during replay and counted a dependency only if that broke the later sequence before its final event.

Across 24 sessions the longest chain was one repair in 13 sessions, two in nine and three in two. All 26 follow-up repairs relied on some earlier change. The live evidence reaches three linked repairs. A separate synthetic preflight reached six accepted edits. These measurements describe software revisions and observable dependencies.

## 5. Follow-up check for premature completion

After the paired trial we asked whether a smaller check could expose the remaining errors. We used each final implementation to find the shortest route to every reachable state. For each event missing from visible coverage, we generated a probe along that route. We ordered probes by route length and event order. The generator used the candidate and input words alone. Evaluation then used the reference rules.

| Exploratory check | Observed outcome |
| --- | --- |
| Run all 172 additional probes across 24 sessions | 25 mismatching traces in 12 incomplete solutions |
| Inspect the first six probes per solution, or fewer if exhausted | 11 of 12 incomplete solutions detected |
| Continue the remaining probes | The last incomplete solution failed on probe 8 |
| Inspect the 12 correct solutions | Zero false alarms |

In checkout with both resources, the first six probes passed. Probe eight applied a second undo after a return. The proposed implementation emptied the cart. The target stayed in the returned state. Ending the investigation at six would have missed this error.

The [probe generator](https://github.com/661818yijack/666/blob/main/tests/s047/coverage.mjs) and [all outcomes](https://github.com/661818yijack/666/blob/main/tests/s047/probes.json) are separate from the preregistered comparison. No result went back to the solvers. The diagnostic had access to a complete reference for evaluation. A real project may need logs, a reliable test or a human decision to establish the expected behavior.

A candidate rule for 666 follows from this example. At the six-item limit, record any uncovered behavior and the next distinguishing check in a linked stage. Mark the current solution as verified only for the behavior supported by evidence. This is a design recommendation. The production flow remains unchanged.

## 6. Reproduce and interpret

The [input manifest](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/tests/s047/lock.json), [task definitions](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/tests/s047/tasks.json) and [protocol](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/tests/s047/protocol.json) were committed before collection. The [session helper](https://github.com/661818yijack/666/blob/108abe0690adabdae6a716d54609ed6c97c8fdbd/tests/s047/session.mjs) recorded each proposal before evaluating it. The [replay](https://github.com/661818yijack/666/blob/main/tests/s047/score.mjs) checks the manifest and raw log hashes, recomputes every transition and calculates the paired results. The [independent implementation](https://github.com/661818yijack/666/blob/main/tests/s047/independent.mjs) scores each word by the transitions it visits in the target. It matched the direct simulation on all 50 revisions and 18 starting tables.

Run from the repository root with Node.js 22 or later after running `npm ci --ignore-scripts`.

```sh
node tests/s047/score.mjs
node tests/s047/coverage.mjs
node tests/s047/crosscheck.mjs
node --test tests/*.test.mjs
```

These commands replay saved data without new model calls. The live trial used instruction-based isolation on a shared host. The exact model build and sampling settings were unavailable. One session per task and condition leaves run-to-run variation unknown. The published targets should stay out of future blind trials.

This pilot covers small forward repairs. It leaves retrieval quality, adoption after a failed attempt, population-based evolutionary search, end-to-end answer quality and monetary cost open. Stage 5, the original eight answer pairs and the website remain unchanged.
