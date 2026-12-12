---
format_version: 1
id: s666.plan.s04-5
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
# 666 · Stage 4.5 · Directional logging and replay

12 December 2026 · Design and experiment plan · Draft P2 · Before Stage 5

Can a reviewer replay a branch, see what changed at each link and explain why it ended?

Stage 4.5 asks whether the recorded work follows 666. Stage 5 asks whether the answers help the user make a better decision.

Proposed R11 · For each attempted transition, record its direction, parent, scenario, data before and after, and outcome. If there is no result, record why. If the cause is unknown, record what evidence is missing. Keep a record of the attempt even when it adds no depth.

R11 is a proposal. The [ten project requirements](https://github.com/661818yijack/666/blob/a65484905b1eb034c18e28961ed99509792931ed/docs/666-project-v0.2.md#ten-core-requirements) remain unchanged. This plan defines future work. It contains no pilot results or Stage 5 scores.

## 1. Keep two kinds of evidence separate

The [review of Stages 1–4](https://github.com/661818yijack/666/blob/a65484905b1eb034c18e28961ed99509792931ed/docs/research/666-s01-s04-review.md#what-counts-as-a-level) found two answers with labels through level 6. Labels alone cannot show how one point affects the next.

| Evidence | What Stage 4.5 will examine | What it can establish |
| --- | --- | --- |
| A · Saved answers | All eight ordinary and eight 666 answers. Use the same rules for both sets. | Which links and stop reasons a reader can find in the text. |
| B · New pilot | Four new runs on existing public cases with an external recorder. Register each request before sending it. | What the recorder requested, what returned and what changed between recorded states. |

For A, give each reader the request and one masked answer at a time. Keep the revision, case, condition and answer hash in a separate key. Mark each inferred link with its exact text span, parent, direction, scenario and data change, basis and stop reason. Use unknown for missing information. A silent ending cannot establish why work stopped.

For B, record observable requests, public claims, evidence references and results. The record covers only actions the runner can observe. A fresh run cannot recover unrecorded work from an earlier session.

## 2. Specify a transition

The root is the question at level 0. A forward link connects a choice or condition to a possible consequence or next decision. A reverse link connects an observation to a possible cause, then to a possible cause of that cause. Mark each link separately. Time order alone does not determine direction.

Use local append-only JSON Lines files for the dispatch register and outcomes. Reuse the project's Node.js tools for hashes, file checks and replay. Keep the exact input and output bytes when available. Save SHA-256 hashes for these artifacts and each serialized state. Freeze the serialization rules before collection.

| Field group | Minimum information |
| --- | --- |
| Identity | Experiment, run, case, tree stage, event ID, sequence, time and attempt ID. Assign stable IDs to the active elements. |
| Position | Branch, source node, proposed child, direction, target level and prior attempt if retried. Root actions have no parent. |
| Scenario | Question or action, scenario before and after, and the condition that connects them. |
| Data | Source state reference, changed keys with old and new values, and resulting state reference. Explain unchanged data. Distinguish unknown, absent and zero. |
| Basis | Evidence reference or explicit assumption for each claim. Keep predicted changes separate from observations. |
| Outcome | Attempt result, branch disposition, reason, missing fact or next action, and any children or continuation. |

### Register before dispatch

1. Register every case root in a manifest. Save its state, scope, width rule and budget. The root call can answer directly, ask for a missing fact or propose branches at depth 0.
2. Before each call, the runner saves a dispatch entry with the input hash and attempt ID. If the write fails, stop before sending. Registration alone cannot prove delivery.
3. After the root call, request one transition at a time. Save one outcome per attempt, including any failure. The recorder assigns IDs and stores all proposed children in the parent outcome before starting any child.
4. When a transition succeeds, create the child. On replay, verify its input state against its parent. Apply the recorded changes and check the resulting hash. A sibling's changes must stay on that sibling.
5. Reconcile roots, declared children, attempts and outcomes. Each proposed child needs linked attempts or an explicit reason it was never sent. Preserve gaps and duplicates. Record any recovery separately.

### A missing result is still evidence about the attempt

| Event | Record | Depth effect |
| --- | --- | --- |
| A result changes the scenario or available decision | Store the change, support and next options. Link each alternative to its parent. | One candidate link, subject to review. |
| Values stay the same | State which hypothesis or decision changed and why. If none changed, explain the lack of progress. | No gain for repetition. |
| The necessary fact is unavailable | Use a null result, identify the missing fact and say what could resume the path. | Stop at the last supported node. |
| Empty reply, timeout or invalid output | Record the observed failure and any known reason. Keep unsupported causes unknown. | No gain. Mark the attempt failed. |
| A dispatch has no outcome | Flag a recording gap. Look for the missing record without fabricating an outcome. | Incomplete evidence. |
| The runner retries | Use a new attempt ID linked to the original at the same parent and target level. | No extra level for a retry. |

## 3. Count depth and explain the stop

For a forward link, ask which consequence or decision would change if the parent condition changed. For a reverse link, ask how this cause could explain the parent observation and what evidence could distinguish it from another cause. Cite the dependency and its basis. A conditional link can be valid while its assumption remains untested.

| Measure | Counting rule |
| --- | --- |
| Reported depth | Highest level explicitly named on this path. Use unknown if labels are absent or cannot be assigned to this path. |
| Connected depth | Count consecutive parent-to-child links from the root. Use the annotated links for A and replayed links for B. Exclude retries and attempts without a child. |
| Supported depth | Count the consecutive links from level 0 that pass the dependency check. Stop the count at the first unsupported or disputed link. |

Report all three per path. Show each reader’s count and the first disputed link. If evidence is missing, give the last verified depth and mark the rest unknown. Six checks attached to one root have width six and depth one. Six failed attempts can add zero levels.

For the pilot, count at most six active elements per analysis stage and six active alternatives per parent. This width choice leaves D01 and D02 open. Keep items beyond a limit in a linked stage with the origin node and state. Each new stage starts at its own root. Never add a seventh link to a path in the same stage.

Classify the next action or stop separately from the attempt result.

- Continue with one child or branch into several declared alternatives.
- Cite the answer that resolves the question or the user statement that excludes the path. A recommendation leaves the user’s choice open.
- Block when a specific missing fact prevents further analysis. Identify the fact and the next check.
- At six links, stop the current stage. Link any remaining question to its continuation.
- An unexplained ending, execution failure or exhausted pilot budget leaves the path incomplete. A direct response or clarification can end at the root.

Apply the [original instruction](https://github.com/661818yijack/666/blob/a65484905b1eb034c18e28961ed99509792931ed/tests/s02/protocol.json) when describing the saved answers. For the pilot, check R06 on each open path. Require six supported links or a valid early stop reached through an unbroken chain of supported links. A justified stop at level 2 is still depth 2. No single score combines trace completeness, supported depth and usefulness.

## 4. Two worked examples

### Forward example · A controlled test with invented data

At level 0, a file contains an active RM100 order and a cancelled RM30 order. The export setting is “omit status”. Assume the following rules for this test.

| Level | Transition | State after the link |
| --- | --- | --- |
| 1 | An export drops the status column. | Both order statuses are absent. |
| 2 | The importer treats missing status as active. | Both orders have active status. |
| 3 | The filter includes active orders. | Both order IDs enter the sum. |
| 4 | The system adds the included amounts. | The total is RM130. |
| 5 | A total above RM120 triggers an alert. | The alert is active. |
| 6 | An active alert holds the batch. | The batch awaits review. |

First replay the saved changes and verify each original state. Then change only the root setting to “include status”. Compute a new path with the same test rules. The importer preserves supplied statuses. The cancelled order stays excluded, the total is RM100, the alert stays off and the batch proceeds. Saved changes alone cannot predict the new result.

### Reverse example · An attempt with no result

Use the same wrong total in a separate synthetic investigation. The investigator has the selected IDs and the imported rows. The original export is missing.

| Attempt | Reverse question | Data before → after | Outcome |
| --- | --- | --- | --- |
| A1 · 0 → 1 | Why is the total RM30 too high? | Included IDs unknown → both order IDs listed in the calculation. | The cancelled order contributed RM30. |
| A2 · 1 → 2 | Why did that order pass the filter? | Imported status unknown → active in the imported row. | The filter accepted the active status. |
| A3 · 2 → 3 | Did the export omit the status? | Exported status unknown → still unknown. | Null. The export is unavailable. Obtain it to resume. |

The branch stops at depth 2 after three attempts. A3 leaves two explanations open. The importer could have supplied a default, or the exported row could already have been wrong. The missing export supports neither explanation over the other. These examples are independent of the saved S074 answer.

## 5. Six work packages

| Order | Work and owner | Evidence of completion |
| --- | --- | --- |
| 1 | The coordinator freezes the requests, both sets of answers, 16 answer hashes, rules and reviewer instructions. | A manifest points to [the reviewed revision](https://github.com/661818yijack/666/commit/a65484905b1eb034c18e28961ed99509792931ed). The original files still match. |
| 2 | Two readers independently annotate the 16 saved answers. | Each has two readings with source spans or an explicit absence. Record disagreements. |
| 3 | The engineer defines the event format and builds a local recorder and replay check. | A controlled example reproduces each state from its parent. The recorder can retain a null result. |
| 4 | A separate reviewer tests the recorder with known-good and broken examples. | All checks below give the expected result. If a check fails, preserve the failure and hold live collection. |
| 5 | The coordinator runs the separate four-case pilot. | Four run records account for all decisions, attempts, stops, failures and remaining gaps. |
| 6 | Two readers check each pilot path. The coordinator prepares the Stage 4.5 report. | Report both readings, unresolved differences, per-path depths and a separate Stage 5 handoff. |

### Checks before the pilot

| Check | Expected result |
| --- | --- |
| Six dependent links and a changed root | Replay the saved chain to depth 6 and RM130. Independently recompute RM100 with the changed setting. |
| Misleading labels | Give six independent checks a chain of labels. Reject the unsupported links. Recognize a valid unnumbered chain. Six sibling links have depth 1. |
| Null, unchanged and retried attempts | Accept the explained block at depth 2. Reject a missing reason, false resolution or depth gain from a retry or repetition. |
| Broken records | Detect a missing root, dropped child, missing or duplicate outcome, invalid sequence, wrong parent, cycle, skipped level or cross-case link. A failed registration prevents sending. |
| State integrity | Detect a stale input, an incorrect delta and changes on an unrelated sibling. |
| Limits and controls | Keep overflow linked. Reject an active seventh item or link. Accept a supported root stop without artificial branches. |

## 6. Pilot limits and handoff to Stage 5

Use the [public case texts](https://github.com/661818yijack/666/blob/a65484905b1eb034c18e28961ed99509792931ed/tests/s02/requests.json). Keep the pilot separate from the saved answers. Freeze the recording instructions, model settings, output limit, timeout and case order before collection. Record any unknown setting. Use one fresh run per case. Give the worker only the case, instructions and relevant parent path. Allow no external tools or follow-up requests to the user.

| Case | Purpose | Maximum calls, including root |
| --- | --- | ---: |
| EXP-003 | Compare two hypothetical branches of the same build request form. The project supplies the target in one and omits it in the other. Hold all other facts fixed. | 13 |
| S074 | Trace missing information and incorrect rule application backward as competing hypotheses. Record what could distinguish them. | 13 |
| S289 | Use the selected TypeScript option and give the first step without reopening the decision. | 1 |
| S019 | Ask which proposal the user approved. | 1 |

The proposed ceiling is 28 worker calls. Each open case allows one root plus two paths of six links. Visit children level by level in declared order. Charge each registration to the cap, including failed attempts. Do not rerun live calls. Report actual calls, failures, input and output sizes separately from reviewer work and local tests. For each unvisited child, record the actual reason. Use budget-limited only when the cap stops work. Leave justified short paths short.

### Decision rules for the report

For each case, show the active elements, the child count at each parent, any overflow and its destination. List each branch with its direction, state changes, three depth measures, stop reason and evidence. Check scope and width separately from depth. A six-link path alone cannot establish all three limits.

| Question | Required evidence |
| --- | --- |
| Is the record complete? | Verify each planned root, every reference and every replayed state. Require a reason for each null result or unsent request. Report both coverage measures below. |
| Does this path meet the 666 depth rule? | For the pilot, mark met for six supported links or a justified earlier stop. Mark unmet for an unsupported link or unexplained end in an intact record. Mark inconclusive for missing records, reviewer disagreement, execution failure or a budget cutoff that prevents a decision. |
| What remains open? | Name the first gap, disputed link or missing fact. Show the next check and its owner. Keep direct and clarification outcomes separate from the open paths. |

For the pilot, count unique attempts with exactly one outcome over all registered attempts. Separately count children with exactly one disposition over all declared children. Require complete coverage in both counts. Mark a zero denominator as inapplicable. Reject duplicate IDs and orphan records even when the counts agree.

Complete Stage 4.5 with an account of all 16 saved texts and a pilot report or a specific failure report. If a source hash changes, pause affected work and check against the frozen revision. Preserve partial evidence. Publish only sanitized material. A fully recorded timeout can pass the recording check while leaving the path inconclusive.

Keep the [original Stage 5 comparison](https://github.com/661818yijack/666/blob/a65484905b1eb034c18e28961ed99509792931ed/docs/research/s02-plan.md#boundaries-for-the-later-comparison) separate. Use fresh judges who did not review Stage 4.5. Give them only the original matched requests, masked answers and original criteria. Vary answer order. Exclude confirmed mismatches. Withhold the answer key, pilot, annotations, case IDs and summaries. Record effort separately. Formatting can still reveal the method. The exact original model builds remain unknown.

The pilot cannot replace a missing historical trace or establish that 666 improves decisions. Preserve the original comparison even if the recorder fails. Stage 5 remains pending.
