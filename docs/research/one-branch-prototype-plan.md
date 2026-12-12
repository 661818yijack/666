---
format_version: 1
id: s666.plan.one-branch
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
# 666 · One branch from a question to its consequences

Preparation only · 12 December 2026 · Proposed for EJ and coordinator review

## 1. What would a successful run show?

A reader can trace one hypothetical sequence, see what else could have happened at every step, and identify exactly which assumption would change the path. The engine selects a scenario to inspect. Only a human can choose a course of action. Keep decision status open throughout.

[EXP-006, key V2](../../tests/s02/requests.json)

> We have three customer stories for a new scheduling tool and two different views of who it should serve. We have one workshop before development starts. In what order should we work on the product vision, requirements and use cases?

Hold **Product Vision → Requirements → Use Cases** fixed as the candidate order. This is an experimental constraint, with no claim that the order is best or that the team chose it. Explore what could happen within it. The stories, audience definitions, workshop duration and decision rights are unknown. Do not invent their contents or report workshop events as facts.

The first run covers one forward branch. Reverse diagnosis, other sequences, sibling expansion, linked-stage execution, UI work, answer judging and adoption are outside this milestone.

## 2. Sources and reuse boundary

The [main snapshot](https://github.com/661818yijack/666/tree/6ed8bc6b4c5b3b536f0211fb6ffc87830df2cf50) is `6ed8bc6b4c5b3b536f0211fb6ffc87830df2cf50`. All relative source links below refer to files inherited from it. Treat the [project draft](../666-project-v0.2.md), especially R01–R07, as design context. The current brief selects a narrower demonstration. Historical results confer no design approval.

| Existing component | Reuse candidate | Gap or constraint |
|---|---|---|
| [Requests](../../tests/s02/requests.json), [case key](../../tests/s02/key.json), [Stages 1–4](666-s01-s04-review.md) | Load V2 by key and verify EXP-006 identity. Preserve the exact question. | The old answer rubric and answers must stay out of generation. |
| [Shared explorer](../../tests/research/explore.mjs), [Full routing](../../tests/s046/full.mjs), [4.6 review](s04-6-results.md) | Carry over unique IDs, direction checks, explicit reasons and advance versus hold tests. | The explorer accepts supplied links and can visit multiple paths. Its review callback cannot establish real-world truth. Avoid a direct call that queues siblings. |
| [4.5 recorder](../../tests/s045/recorder.mjs), [pilot](s04-5-results.md) | Adapt hash, dispatch-before-response and pending-attempt replay patterns. Retain failures. | Bound to a pilot design and queue. A recorded call or a root stop alone proves no progression. |
| [4.7 engine](../../tests/s047/engine.mjs), [sessions](../../tests/s047/session.mjs), [coverage](../../tests/s047/coverage.mjs) | Adapt packet construction, one-candidate transitions and negative probes. | Its table checks have known answers. Workshop predictions lack that oracle. [4.7 E](s04-7e-results.md) supplies no mandatory reasoning method. |
| [W01 schema](../../tests/w01/flow.schema.json), [decoder](../../tests/w01/flow.mjs), [results](w01-results.md) | Reuse the zero versus unknown distinction, conditional arithmetic and stable ranking tests. | Issue survival, two observation windows, fixed horizons and complementary closure events do not transfer directly. |
| [Prepared website](../../web/index.html) | Reference for how changed assumptions affect descendants. | No live model connector or durable branch store is demonstrated there. |

Two separate research heads were inspected.

- [Stage 5 at a7011ab98e048063cf133587445d06f2f1b4ee34](https://github.com/661818yijack/666/blob/a7011ab98e048063cf133587445d06f2f1b4ee34/docs/research/s05-results.md) compares saved answers. Its V2 judgments do not select a sequence here.
- [Unified W01 at e5998122cb6bce62c4e913a2df46b1c9c269001e](https://github.com/661818yijack/666/blob/e5998122cb6bce62c4e913a2df46b1c9c269001e/docs/research/w01-unified-spec.md) separates stored and derived fields. Its [schema](https://github.com/661818yijack/666/blob/e5998122cb6bce62c4e913a2df46b1c9c269001e/tests/w01/unified.schema.json) and [reader checks](https://github.com/661818yijack/666/blob/e5998122cb6bce62c4e913a2df46b1c9c269001e/tests/w01/experiment.py) illustrate why cross-record validation matters. Neither is adopted.

## 3. Proposed branch contract

**One level means one accepted action–outcome transition.** Level 0 holds the initial context. At levels 0–5 a nonterminal state may produce one successor. Level 6 records the sixth consequence and stops before generation. A complete run has seven states, six selections of each kind, 6–36 action records and exactly 18 outcome records. Generating candidates, retrying, validating or renaming a state never increases depth.

Track the workshop phase independently of depth. Start in Vision. A step can stay in its phase or move to the next phase when its prerequisite is explicit. To enter Requirements, record an agreed or hypothetical provisional audience, intended outcome and unresolved risks. To enter Use Cases, record candidate requirements tied to that vision. A provisional premise remains visible downstream. Do not assume agreement or force phase completion at a particular depth. Record whether the sequence was actually reached at termination.

For example, the first template can prefill the two competing audience views as unresolved and ask what the team could do to clarify the vision. A hypothetical provisional audience could constrain which requirements to draft next. It would not establish that either audience is correct. This illustration supplies no model output, figures or selected path.

### One expansion

1. Load the immutable root, current state, immediate parent and selected incoming pair. Reconstruct active assumptions and remaining workshop constraints from ancestors. Verify all hashes before a call.
2. Prefill a typed action request. Ask the model for one to six distinct feasible next actions within the phase, their conditions, estimates and reasons. Require a shared actor, decision point and horizon. Validate the complete set before selection.
3. Select the highest positive action estimate. Resolve ties by ascending stable ID. The controller assigns IDs by sorted normalized action text before selection. Use Unicode NFC, trim and collapse whitespace, compare UTF-8 bytes and reject normalized duplicates. Never rank by desirability. Store the policy version, eligible IDs, comparison keys, chosen ID and reason.
4. Send only that action with its relevant scenario context for outcome generation. Require exactly Best, Average and Worst, each with a distinct consequence, time window, assumptions, estimate and concrete change. Define one observable classification rule first. For this case, use readiness for the next workshop task at the stated checkpoint. Best means ready with no unresolved prerequisite. Average means able to continue under an explicit provisional assumption. Worst means blocked. Average is a category, not a numerical mean. Use the same checkpoint for all three.
5. Select the highest positive conditional outcome estimate. Break ties in fixed order Average, Best, Worst. Preserve all other outcomes and actions as unexpanded records. No outcomes for unselected actions. No child for unselected outcomes.
6. Apply only the selected change. Require a changed decision-relevant fact, hypothetical condition, constraint or artifact and a causal explanation. Carry the provenance of each change. Check for cycles and phase violations. Validate the outgoing record and incoming child together. Commit both atomically before recursion. A selected blocking outcome becomes a recorded terminal child when it changes the state and no in-scope recovery remains.

### Probability contract

- **Action** means the estimated chance the workshop participants would take this action next, given the scenario and fixed candidate order. The controller's deterministic selection is separate. If actions could co-occur, define distinct first moves or combine them. Treat the list as potentially incomplete. For mutually exclusive first moves, require a total at most 100% and expose the remainder as unlisted mass. Never silently normalize. Flag when unlisted mass exceeds the chosen estimate.
- **Outcome** means the estimated chance of the stated result given that action and context. Mutually exclusive, exhaustive readiness categories must total 100%. Require a nonempty partition explanation. If real distinctions do not fit, stop for clarification rather than assign artificial numbers.
- Use integer basis points from 0 to 10,000, displayed as 0–100%. Each numeric entry carries why, when, uncertainty, assumptions and basis. Use a qualitative uncertainty rating with its reason and what observation would change the estimate. Without empirical support label the number a subjective estimate. Never infer a workshop frequency from W01 or from the existence of three stories.
- Unknown is explicit null with reason. A supported zero is numeric and cannot be selected. A measured zero needs a positive denominator and zero occurrences. Require comparable population, window, source and counts for any measured claim. A missing denominator cannot produce a measured rate. With unknown values needed for selection, or no positive candidate, retain the partial proposal and stop for insufficient basis. No fallback to zero or uniform values.
- Show chosen action and outcome estimates separately. If every component is defined on compatible conditional events, derive the joint transition as (actionBp × outcomeBp) / 10000². Multiply successive conditional transitions from root mass 1 using exact fractions. Round only for display. This describes a hypothetical sequence under the stated assumptions. It is neither a calibrated forecast nor the probability that the controller will choose it. With incompatible events, show the joint value as unavailable with reason.

### Stops and failed runs

Check depth before requesting another expansion. At depth six record depth_limit and any unresolved issue. Earlier, permit goal_reached, missing_evidence, no_feasible_action, insufficient_basis, blocked or repeated_state. Require a specific reason, supporting context or proposal reference, what remains unresolved, and what would allow continuation. Goal reached requires a traceable consequence for the use-case phase. A repeated candidate is retained as an attempted change at the current level. Never commit a duplicate child.

A semantic stop requires an explicit, valid terminal record. Before action selection this can replace an action list only with a justified no-result declaration. After selection retain all work up to the stop point and identify the incomplete phase. A blank response, malformed JSON, missing category, timeout, hash failure or exhausted technical budget is a failed or interrupted run. Never count it as a justified stop. A root-only stop is reportable but leaves recursive progression unproven. Require at least one real transition for the milestone and a separate six-transition fixture for boundary coverage. If overflow is identified, retain an origin reference for future linked-stage work. Reject excess active entries without silent truncation.

## 4. Preliminary state schema

Proposed logical fields only. No executable schema or prototype is included. Require nonblank strings, explicit types, closed objects and unique scoped IDs. Conditional fields become mandatory when their condition holds.

| Record | Mandatory | Conditional or optional |
|---|---|---|
| Run | runId, schemaVersion, policyVersion, sourceRevision, caseId, key, request, requestHash, direction, sequence, scopeItems (1–6), rootId, decisionStatus=open | Optional owner notes and linked-stage references |
| State | id, runId, parentId, level, phase, scenario, context, evidenceRefs, assumptions, status, stateHash | Only root has null parent. Every child needs incomingActionId, incomingOutcomeId, delta and whyChanged. Optional unresolvedQuestions |
| Expansion | stateId, actions, selectedActionId, outcomes, selectedOutcomeId, selectionTrace, childId | Required on advance. A typed stop uses only fields reached, with stoppedAt and reason. Optional deferredRefs |
| Action | id, stateId, actor, action, preconditions, estimate | Optional cost, duration, dependencies |
| Outcome | id, actionId, category, consequence, change, estimate | Shared checkpoint and partition required on the outcome set. Optional impact |
| Estimate | valueBp, basis, why, when, uncertainty, evidenceRefs, assumptionRefs | Unknown requires reason. Measured requires source, sampleSize, occurrences, population and observationWindow. Subjective requires an explicit assumption. Optional sensitivity notes |
| Evidence or assumption | id, kind, statement, origin | Source locator and revision for evidence. For assumptions include how to test and any superseded ID |
| Terminal | stateId, code, reason, supportRefs, remainingQuestions, resumeCondition | Record last reached phase and whether the candidate sequence was completed. Optional continuation link |

Keep immutable state snapshots separate from expansion records so adding the next step never changes an ancestor hash. Derive depth independently from parent links and compare it with recorded level. Derive counts, path mass, leaves and maximum depth. Store model adapter, available settings, prompt version, request and raw response hashes, attempt IDs, timestamps, errors and commit markers in a separate execution journal. Record unknown backend settings explicitly. Never store credentials.

## 5. Seven proposed implementation steps

Use the repository's Node.js test conventions and isolate future prototype files from existing trials. Each step requires its own evidence. All seven are pending.

| Step | Work | Acceptance evidence |
|---|---|---|
| 1 · Branch contract | Freeze the V2 input, phase gates, probability meanings, tie rules and stop matrix. | Trace one paper transition and one early stop. Each has an unambiguous next state or terminal reason. A tied input yields the same choice after permutation. |
| 2 · Data schema | Define versioned JSON Schema and relational invariants for run, state, expansion, estimates and terminal records. | Valid root, transition, terminal and unknown examples pass. Mutations covering every required field, wrong types and forbidden fields fail at the documented layer. |
| 3 · Template generator | Prefill known values, parent context and unresolved assumptions. Keep model-owned fields empty until generation. | Identical inputs give byte-identical templates. Verify root and child fields against source. Reject foreign parent IDs, missing context and attempts to overwrite frozen values. |
| 4 · AI adapter | Separate action and selected-action outcome requests. Save raw replies before parsing. Inject a fixture adapter for tests. | A controlled adapter test records one request of each type with matching hashes. A timeout and malformed reply produce no child. No model field can choose the winner or alter IDs. |
| 5 · Validation | Implement shape, graph, evidence, selection and arithmetic checks with independent negative fixtures. | Every seeded defect below is rejected for its intended reason. Valid controls pass. Report expected, executed and failed counts. A zero-test run fails. |
| 6 · Recursive controller | Add single-child recursion, atomic commits, crash recovery, terminal handling and offline replay. | A fixture reaches seven states with exactly 12 generation requests and none at level six. Exercise each stop code and interrupt before and after commit. Resume without duplicate expansion. |
| 7 · One live branch | After separate authorization, run V2 once with the fixed candidate sequence. Preserve every attempted call. | One nonempty connected trace reaches level six or a justified earlier stop after progress. Recompute from saved replies offline. Publish counts, selections, discarded possibilities, uncertainty, stop evidence and replay differences. Report any failure without substituting a fixture or another run. |

## 6. Validation and replay

Use stable UTF-8 serialization with sorted object keys, preserved arrays and integer values. Hash raw model bytes separately with SHA-256. Hash each state excluding its own digest. Link journal events to the prior digest. Commit a validated expansion, successor and checkpoint through a single atomic transaction. A unique run/state/phase key prevents duplicate dispatch. If a request is pending without a saved reply, report interruption and require explicit recovery instead of generating a replacement.

| Check | Deliberate rejection examples |
|---|---|
| Completeness | Empty run, blank model reply, missing root or terminal, empty action set passed as success, missing Average, skipped validation or a report with no tested records |
| Identity | Duplicate IDs, duplicated normalized action, repeated outcome category, missing or foreign evidence reference, swapped selection, duplicate response or two children |
| Topology | Orphan, cycle, skipped level, wrong selected parent, expansion of an unselected possibility, premature phase jump, seventh active action or level seven |
| Estimation | Negative or over-limit value, unknown treated as zero, measured rate without evidence, occurrences above sample size, inconsistent rate, outcome total off by one basis point or wrong path product |
| Integrity | Edited request, changed saved reply, replay with a different policy, uncommitted child counted, terminal with no reason or an unexpected extra model call |

For a run with d committed transitions, reconcile exactly d + 1 reachable states, d committed expansions and one terminal. Count any final partial attempt separately. Match every dispatched request to one response or recorded failure. An offline verifier starts from the pinned question and raw replies, reconstructs normalized IDs and selections independently, and compares every field, parent, probability and terminal reason. Disable model calls on replay. Require zero unexplained differences. Replay proves reproducibility of recorded processing. It cannot establish that a new model call would generate the same text.

## 7. Decisions for review

1. **Meaning of likelihood.** Confirm participant next-action likelihood, conditional readiness outcomes and permission to stop on unsupported estimates. Forced numbers invite false precision.
2. **Path selection.** Confirm highest listed likelihood with the proposed tie rules. A locally likely choice may miss an important low-probability consequence. No global optimum is implied.
3. **Completion.** Confirm one accepted transition as the minimum live demonstration and whether reaching Use Cases is required in addition to a valid stop. Depth alone does not imply that the workshop can finish.
4. **Execution environment.** Choose the model adapter, data boundary and call budget. Proposed ceiling is 12 generation calls, no automatic retries. Pin the selected runtime and settings before execution.

A human reviewer can inspect whether the alternatives are distinct, the conditions credible, the estimates defensible and the selected change causally meaningful. Deterministic checks establish structure, references and calculations only. No preference judge or automatic adoption step is proposed.

**Stop for review.** This document authorizes no implementation, model run or merge.
