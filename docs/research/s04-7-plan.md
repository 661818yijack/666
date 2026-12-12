---
format_version: 1
id: s666.plan.s04-7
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
# 666 · 六六六 · Stage 4.7 plan

12 December 2026 · P01 · Before collection · [Stage 4.6 evidence](https://github.com/661818yijack/666/blob/84e2c0c7628c36feaa26874da404dad4ba6d365f/docs/research/s04-6-results.md)

## 1. Decision

Should 666 offer a solution to a related problem, a verified partial solution to this problem, or both when generating the next proposal? Measure whether either input helps on unseen behavior. Report when a proposed fix fails or loses ground.

Stage 4.6 supplied every proposal. Here the solver sees the problem, current behavior and the first failing example. Each new candidate depends on live feedback. The comparison tests reuse when a resource is available. Retrieval, deciding when to request help, population search, crossover and mutation remain separate questions.

## 2. Six paired software tasks

Recover a small event handler. Its six rows specify the next state for four events. The initial implementation ignores every event. Each task has one objective. All 24 transitions can affect the final tests. Reference behavior is fixed before any session starts.

| Task | Supplied rules | Related machine disagrees in | Cells reached during feedback |
| --- | --- | ---: | ---: |
| T1 · Build pipeline | Complete | 2 / 24 | 15 |
| T2 · Delivery queue | Partial | 2 / 24 | 17 |
| T3 · Replica sync | Partial | 6 / 24 | 15 |
| T4 · Batch counter | Complete | 6 / 24 | 15 |
| T5 · Circular buffer | Complete | 11 / 24 | 24 |
| T6 · Checkout workflow | Partial | 11 / 24 | 15 |

A partial specification describes a legacy program with some undocumented rules. Its exact behavior may be impossible to infer uniquely. A separate unfinished implementation reveals 12 verified target cells per task. The selection rotates by row and task. The related example uses the same state and event names. Its disagreement count is hidden from solvers. The examples are constructed for this experiment.

## 3. Four conditions

| Arm | Related example | Unfinished target |
| --- | --- | --- |
| D · Direct | Absent | Absent |
| A · Analogy | Available | Absent |
| P · Partial | Absent | Available |
| B · Both | Available | Available |

Use one fresh model session per cell, with the same instruction, starting table, active tests and proposal budget. Vary launch order by task as recorded in the protocol. Allow concurrency. Sessions receive no other runs or answer files. Use an instruction boundary on the shared host. There is no technical isolation against a solver deliberately inspecting files.

## 4. Generate and verify

1. Register the task and available resources. Show the current table, pass count and first failing sequence with expected and actual traces.
2. Generate one complete replacement. It may change several entries together. Record the source used, predicted last state for the visible failure, relationship, change and risk before execution.
3. Use Compact for one forward proposal. A check attaches, uncertainty holds and repeated states cannot advance. The solver supplies its own direction review. The evaluator alone decides which changes pass.
4. Require a correct prediction, a fix for the full failing sequence, at least one new pass and no lost pass. Preserve the current table on rejection. Log the reason and the exact gains and losses for evaluated effects.
5. Invoke the same procedure on the retained state and new feedback. Each proposal costs one of six attempts. An accepted revision adds one level. A rejected sibling consumes an attempt at the same level. Stop on an active pass, an explicit stop, invalid input, interruption or the sixth attempt. Keep failed runs. No reruns.
6. Record depth separately from dependency. For each repaired witness, record whether a previously changed transition on its correct prefix was essential. Count linked repairs only when reverting an earlier change would break the later witness before its final event. Six independent changes do not establish six levels of causal reasoning.

## 5. Score without feedback

During search use the 84 sequences of lengths one through three and three longer prefixes of a fixed six-event probe. Test every intermediate state. Score the retained table offline on every length-seven sequence, 16,384 per task. Keep the scores hidden until collection closes. The sequences are disjoint. Many transitions are shared. A second implementation checks final counts. Also score the unedited related machine and the unfinished draft with unknowns filled by self-loops.

The primary outcome is a perfect score on the unseen sequences. Also report the fraction passed, previously passing sequences lost, proposals used, accepted changes, errors, and active passes that hide remaining defects. A stopped or interrupted session keeps the last verified state and its status. Treat a missing session as incomplete and withhold a default recommendation.

Compare A against D and B against P for the effect of offering an analogy. Compare P against D and B against A for offering a draft. For each resource report all 12 paired differences, exact wins, ties and losses and the mean percentage-point change. Count each task once per comparison. These are six tasks with two related contrasts each. The many sequences do not constitute independent experiments.

Recommend a provisional default only if the resource adds at least one perfect outcome, loses none, improves the mean by at least five percentage points and has more wins than losses. Otherwise describe conditional use or uncertainty. Inspect complete and partial specifications and the three mismatch groups separately. These are exploratory comparisons. Do not select thresholds after seeing results.

## 6. Evidence and boundaries

The [case-based reasoning cycle](https://doi.org/10.3233/AIC-1994-7104) motivates trying an earlier solution and adapting it. [Smith and colleagues](https://people.cs.umass.edu/~brun/pubs/pubs/Smith15fse.pdf) evaluated program repairs on independent tests. Their study motivates the separate scoring set. Neither source establishes that this implementation will benefit.

The experiment tests adaptive generation and verification on small forward repairs. All conditions can build on their own successful edits. The draft comparison measures the benefit of additional prior work. The design cannot isolate the value of self-review, prove general performance on production repositories or measure autonomous discovery of the right reference. Preserve the earlier studies, website and Stage 5 answer pairs.
