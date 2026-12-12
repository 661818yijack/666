---
format_version: 1
id: s666.review.s04-5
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
# 666 · 六六六 · Stage 4.5 results

12 December 2026 · Directional logging and replay · Run P01 · [Original plan](https://github.com/661818yijack/666/blob/cef9ebca38d2ad71c31e0980de45ebbb9817038c/docs/research/s04-5-plan.md)

## 1. Decision

Run a small Stage 4.6 before judging the depth of a live 666 analysis. Repair the response format and test how reviewers identify the parent of each link. Leave the product requirements and the original answer pairs unchanged.

All four workers replied. The recorder rejected all four replies at level 0. We can replay each failure and identify why the four planned branches never started. We have no live evidence about how far those branches would have gone.

| Question | Finding |
| --- | --- |
| Did every registered attempt get an outcome? | Yes. Four registrations, four recorded failures, no duplicate or missing outcome. |
| Did the recorder accept a root? | No. It accepted 0 of 4. No child entered the queue. |
| Can we trace a change through six levels? | The controlled example passed. Live depth remains inconclusive. |
| Can two readers consistently reconstruct depth from the saved answers? | They gave the same maximum supported depth to 8 of 16 answers. Identical counts can hide different paths. |
| Does 666 produce better answers? | This experiment did not assess usefulness. Stage 5 remains pending. |

## 2. A · What the original 16 answers show

We froze the [source revision](https://github.com/661818yijack/666/commit/cef9ebca38d2ad71c31e0980de45ebbb9817038c), requests, answer hashes and reading rules. Two AI readers each received all 16 answers, one at a time, in different masked orders. They could see the wording and formatting. They could remember earlier packets in their own reading session. Neither received the condition key or the other reader’s judgments.

Each link needed an exact source excerpt, direction, change, basis and a judgment about dependence on its parent. Count connected links from the question at level 0. Stop the supported count before the first link the reader rejects. For the summary below, take the longest supported path each reader found in each answer. These numbers describe the readers’ interpretations of the text.

| Request | Ordinary A | Ordinary B | 666 A | 666 B |
| --- | ---: | ---: | ---: | ---: |
| S074 · Cancelled orders | 3 | 5 | 3 | 2 |
| EXP-001 · Review coverage | 4 | 2 | 6 | 6 |
| EXP-003 · Rust build form | 3 | 4 | 5 | 5 |
| EXP-004 · Weekly investigation | 4 | 4 | 8 | 8 |
| EXP-006 · Workshop | 5 | 6 | 4 | 3 |
| S290 · Open language choice | 3 | 3 | 3 | 2 |
| S289 · TypeScript selected | 1 | 2 | 2 | 2 |
| S019 · Missing proposal | 0 | 0 | 0 | 0 |

The maximum matched in 3 of 8 ordinary answers and 5 of 8 answers with 666. On the six open requests alone, the counts were 2 of 6 and 3 of 6. Across both conditions the readers agreed on 5 of 12 open answers. We cannot estimate the effect of the method from these small counts.

Reader A annotated 91 paths and reader B annotated 95. The counts include short alternatives and repeated prefixes. All 483 link excerpts point to the saved text. A path longer than six remains visible as a finding about interpretation. It earns no credit for exceeding the limit. The [original instruction](https://github.com/661818yijack/666/blob/cef9ebca38d2ad71c31e0980de45ebbb9817038c/tests/s02/protocol.json) permitted up to six links where helpful. We did not impose the stricter pilot rule on the old answers.

### Where the readings differ

| Example | First issue a reviewer can check | Consequence for measurement |
| --- | --- | --- |
| S074 · Ordinary | B starts by making example orders and computing a reference total. A starts at the experiment that omits the guide. | Counting preparation adds two links to the longest path. |
| EXP-001 · Ordinary | After checking file coverage, A chains locating the passage and applying it. B treats those checks as alternatives. | A records four links and B records two. |
| EXP-001 · 666 | Both assign six reverse links. At link 2, opening the wrong revision can explain a bad approval even if every required document was opened. | A second diagnostic check needs evidence that it explains the first condition before it counts as a deeper cause. |
| EXP-003 · 666 | Both support five links on the guided path. A calls the endpoint a limit and B calls it resolved. On the prefilled path both reject link 5. | Confirming the target alone does not establish review of the whole request. The two paths differ despite the matching maxima. |
| EXP-004 · 666 | Six screening questions concern one disagreement. At link 7 the answer changes to ranking a pool of candidates. A attaches the deadline exception to level 1 and B to level 8. | Both count eight. The source has no explicit new root at the change of task. The stage boundary is unresolved. |
| EXP-006 · 666 | After selecting the audience, A proceeds to use cases. B inserts requirements and questions the next dependency. | The longest supported paths have four and three links. |

The [manifest](https://github.com/661818yijack/666/blob/main/tests/s045/manifest.json) maps each opaque packet to its source. [Reader A](https://github.com/661818yijack/666/blob/main/tests/s045/audit/A.json) and [reader B](https://github.com/661818yijack/666/blob/main/tests/s045/audit/B.json) preserve the separate path counts, labels, stop reasons and links under the [reading rules](https://github.com/661818yijack/666/blob/main/tests/s045/audit/rules.md). Spans use zero-based Unicode character offsets with an exclusive end. An unknown label or an unexplained stop stays unknown. A reader’s exclusion label alone cannot prove the user excluded a path.

## 3. B · What the four live runs recorded

We froze the [pilot design](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/design.json), [review instructions](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/review.md) and [file hashes](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/lock.json) before collection. A local [recorder](https://github.com/661818yijack/666/blob/main/tests/s045/recorder.mjs) wrote each input before the coordinator sent it to a fresh worker. The coordinator copied the visible request and returned line as UTF-8 text. The record cannot verify provider delivery, hidden instructions or internal work. Exact model builds and sampling settings were unavailable.

| Case | Direction | Elements | Planned alternatives | Calls used / cap | Input / output bytes |
| --- | --- | ---: | ---: | ---: | ---: |
| EXP-003 | Forward | 3 | 2 | 1 / 13 | 695 / 293 |
| S074 | Reverse | 3 | 2 | 1 / 13 | 702 / 420 |
| S289 | Direct control | 2 | 0 | 1 / 1 | 647 / 308 |
| S019 | Clarify control | 1 | 0 | 1 / 1 | 413 / 154 |
| Total | | | 4 | 4 / 28 | 2,457 / 1,175 |

The pilot used four worker calls, with no live retry. The budgets were ceilings. The counts exclude reading, local tests and the offline diagnosis. These are visible text sizes. We did not measure tokens or monetary cost.

### What happened at the root

The instructions displayed `END | result | key=value | basis | reason or next question`. The parser expected an action in field one. Every reply used the literal word `END` there and put the action in field two.

| Case | First two fields returned | Visible content | Recorded result |
| --- | --- | --- | --- |
| EXP-003 | `END` then `SPLIT` | Confirm the supplied target or request an absent target. | Failed at root |
| S074 | `END` then `SPLIT` | Separate missing rule or status from incorrect application. | Failed at root |
| S289 | `END` then `DIRECT` | Start TypeScript tests from the Python examples. | Failed at root |
| S019 | `END` then `CLARIFY` | Ask which action the user approved. | Failed at root |

All four [outcomes](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/outcomes.jsonl) contain the original returned line and the reason `Invalid output. root action`. Each points to one [dispatch](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/dispatch.jsonl). The recorder set the result to null. Before and after state hashes match. The input scenario remains the question, with no accepted change in data.

Two independent [pilot readers](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/readings.json) agreed that both controls visibly met their content goals. All four executions remain inconclusive. The recorded prefix is zero, with no unsupported link to identify because no child existed. The worker text did not report a path depth. Connected depth is zero. Deeper support is unknown.

### Why the branch count matters

The recorder registered no child IDs. Coverage of created children therefore has a zero denominator. The design nevertheless named four intended branches. We reconciled them separately after the run.

| Intended branch | Sent | Reason |
| --- | --- | --- |
| Project supplies the target | No | EXP-003 root rejected before branch creation. |
| Project omits the target | No | EXP-003 root rejected before branch creation. |
| Missing information | No | S074 root rejected before branch creation. |
| Incorrect application despite complete inputs | No | S074 root rejected before branch creation. |

All four planned branches have an explanation. None received a transition request. The live run exercised neither overflow nor propagation to another level. Its rejection was an execution failure. It cannot count as a justified early stop.

## 4. What the checks establish

Before the pilot, 30 existing tests and 12 new tests passed. The [calibration record](https://github.com/661818yijack/666/blob/main/tests/s045/pilot/calibration.md) includes the first fixture mismatch and its correction. In separate controls, a reader recognized six independent checks as siblings, identified three unnumbered links and rejected a repeated unknown as a resolution.

| Test | Observed result |
| --- | --- |
| Forward fixture, original | Omitting status included a cancelled RM30 order. The six links produced RM130 and a held batch. |
| Forward fixture, changed setting | Keeping status with the same orders produced RM100. The batch proceeded. The fixture recomputed the path independently. |
| Reverse fixture | The selected IDs and imported status explained two links. The third attempt lacked the export. The log retained the reason at depth two. |
| Damaged records | The checks caught a dropped child, duplicate outcome, wrong parent, stale data, sibling contamination and a seventh active link. |
| Offline diagnosis after the pilot | On temporary copies, exchanging only the first two fields let all four replies pass the parser. Every accepted copy then had the meaningless result `END`. |

The offline test isolates the immediate rejection and exposes a second defect. The parser accepts a placeholder as a result. The preflight tests supplied well-formed examples directly to the recorder. They missed how a worker could interpret the printed format. The four original failures remain unchanged. No synthetic output became a pilot event.

After collection five additional checks brought the total to 47 passing tests on Node.js 24.24.0. These checks include reproduction of the failures. Run the following from the repository root to verify the evidence without calling a model.

```sh
node --test tests/*.test.mjs
node tests/s045/recorder.mjs check
```

The second command prints the case, requests, outcomes, created children and pending queue. The [result tests](https://github.com/661818yijack/666/blob/main/tests/s045-results.test.mjs) check source hashes, excerpts, depth summaries, post-run branch accounting and the offline diagnosis.

## 5. Recommended scope of Stage 4.6

Keep the four cases. Give a new run its own identifier. Leave P01 available as the failure example. These are proposed checks for a later stage.

| Owner | Change | Evidence needed to finish |
| --- | --- | --- |
| 1 · Engineer | Use named fields for action, result, data, basis and next step. Generate the instructions and validator from the same definition. | Each action has a valid example. Reject a missing action, shifted fields and placeholder results. |
| 2 · Engineer | Test the exact instructions that workers receive. | A fresh worker produces a usable record for each root type before a full trial. Preserve any failures. |
| 3 · Recorder owner | Register planned branches independently of the root reply. | A rejected root automatically leaves each planned item with a reason. Distinguish planned, created and attempted counts. |
| 4 · Method reviewer | Ask what the child explains or changes. Allow a separate label for a diagnostic check. | Readers distinguish a competing cause from a cause of its parent in EXP-001. |
| 5 · Method reviewer | Mark a change of question and its starting state. | Readers agree where EXP-004 moves from screening one dispute to ranking several, or record the precise disagreement. |
| 6 · Coordinator | Try the repaired flow in both directions and retain the two controls. | Capture and replay live changes below the root in both directions. Account for every proposed branch and failed attempt. Check justified stops separately. |

If only the syntax changes, the placeholder test can still pass incorrectly. If only the reading rules change, the pilot still cannot reach a child. Both corrections belong in the next experiment. The interface and six views can wait.

## 6. Stage 5 handoff

Stage 4.5 closes with a completed text audit and a documented pilot failure. Stage 4.6 is recommended and has not started. R11 remains a proposal. The width convention of six alternatives per parent applied to this pilot design only.

Preserve the original eight matched pairs and the [original criteria](https://github.com/661818yijack/666/blob/cef9ebca38d2ad71c31e0980de45ebbb9817038c/tests/s02/key.json). Use fresh judges, vary the order, mask the condition and withhold all Stage 4.5 material. Exclude confirmed mismatches and record extra effort separately. The original comparison remains possible even if the recorder fails. No Stage 5 scores were assigned.
