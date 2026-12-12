---
format_version: 1
id: s666.research.direction-review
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
# 666 · 六六六 · Review the direction before counting a level

12 December 2026 · Research proposal 1 · [Study data](https://github.com/661818yijack/666/blob/main/tests/research/direction-review.json) · [Stage 4.5 baseline](https://github.com/661818yijack/666/blob/80e262310e296c9a79d6a8d8bc142de79a85aba8/docs/research/s04-5-results.md)

## 1. Decision

Try EJ’s proposed order. At every node, have a language model review the proposed relationship to the current parent. Then let deterministic functions evaluate the record, decide what can change and choose whether the same procedure runs again.

The first question is whether the two statements belong on one path. Only then ask which way the relationship runs. A second explanation of the original failure can belong beside the first. A request to inspect a log can belong on the existing node. Neither needs a new level below that node.

A small controlled study reached six levels in both directions. A second example released one proposal at a time. It stopped at three when the fourth claim lacked support. The cases were prepared in advance. The study did not test autonomous generation or establish that this order is faster or more accurate on real projects.

### Why change the existing process?

In the [Stage 4.5 audit](https://github.com/661818yijack/666/blob/80e262310e296c9a79d6a8d8bc142de79a85aba8/docs/research/s04-5-results.md#2-a--what-the-original-16-answers-show), readers agreed on the maximum supported depth of 8 of 16 answers. In EXP-004 both counted eight links. One placed the deadline condition at level 1 and the other at level 8. Checking the parent of each new claim gives the reviewer a specific place to detect that disagreement.

Stage 4.5 also rejected four live roots. Keep the failed records. This study used named fields for research observations. It did not repair that recorder, reopen the failed runs or start Stage 4.6.

## 2. Separate the search direction from the dependency

Assume a filter admits only active orders. The system included a cancelled order worth RM30.

| Search | Current parent | Candidate | Review question |
| --- | --- | --- | --- |
| Forward | The imported row says active. | The filter includes the row. | Would changing the status to cancelled exclude it under the same rule? |
| Reverse | The filter included the row. | The imported row may have said active. | Could that status explain inclusion? What would distinguish this explanation from a filter defect? |

The mechanism runs from status to inclusion in both rows. Reverse search walks from the observation to a possible cause. To test a proposed cause, apply the rule forward from that cause. Several causes might produce the same observation. A successful replay alone cannot prove which one happened.

Give the reviewer the objective, search direction, parent ID and state, candidate and relevant evidence. Ask for the relationship, the parent it refers to, a specific basis and a distinguishing observation. Use a fresh reviewer context when comparing alternatives. Do not ask the reviewer to award a level.

| Reviewed relationship | Deterministic action | New depth below this parent |
| --- | --- | ---: |
| Consequence in forward search or possible cause in reverse search | Check evidence, state change, limits and the applicable rule. Advance only on the required support. | 1 if accepted |
| Opposite direction | Keep the suggestion available for a separate search. Do not silently switch direction. | 0 |
| Competing explanation | Propose a sibling at the shared ancestor. Review the new parent before attaching it. | 0 |
| Diagnostic action | Attach the check. Treat its eventual observation as new evidence. | 0 |
| Repetition or insufficient support | Record a duplicate or hold the claim with the missing fact. | 0 |
| New objective | Link a new question to its origin and start its analysis at zero. | 0 |

The reviewer can identify a meaningful relationship in language. A deterministic function can check the stored identity, scope, input values, actual rule and resulting calculation. With no independent rule, the function can still record a hypothesis and its assumptions. It cannot certify the meaning of the prose. A design may explore what follows under that hypothesis in a separate conditional path. Display the assumed premise and keep its depth separate from verified claims.

## 3. Recursive procedure

Use one objective per analysis stage. The root starts at zero. Pass the current state to the next call only after the evaluator accepts the transition. For the proposed breadth-first version, the function calls itself on the next group of accepted nodes. This gives the remaining siblings a turn before any one branch goes deeper.

1. State the objective, known information and direction. If the choice is settled or a crucial input is missing, allow an answer or clarification at the root.
2. Propose alternatives. Register each before requesting a review. Generate proposals separately from the review when independence matters.
3. Ask the model which relationship each proposal has to its immediate parent. Require a basis or an explicit unknown.
4. Run deterministic checks. Reject stale parents, malformed or placeholder responses, cycles and duplicate transitions. A failed call retains its reason. A missing observation remains unknown.
5. Save every disposition. Recompute an accepted child from its own parent state. Keep the source, assumption, changed fields, old and new values and any remaining uncertainty.
6. Repeat on accepted children until the question is settled, excluded by the user, blocked by a named fact, or at the limit. A resource cutoff leaves the path incomplete.

### Decision rule for a single transition

The evaluator returns a disposition, a reason and any change in state. Apply the first matching rule. An independent rule is a versioned function selected from the task definition. The model may suggest the inputs but cannot supply its own passing condition.

| Check in order | Result when the check applies |
| --- | --- |
| Missing or invalid response, wrong parent version or missing basis | Log failure. Keep the old state. |
| Unknown relationship, conflict between required reviewers or insufficient evidence | Hold and name the smallest distinguishing observation. |
| Different objective, check, sibling, repeat or opposite direction | Use the placement table in section 2. |
| Repeated state on this path or no change to the scenario, data or decision | Keep the attempt and explain why it adds no depth. |
| No applicable rule, or a proposed output conflicts with a recomputation | Separate an unverified hypothesis from a contradicted claim. Neither advances the verified path. |
| Compatible relationship and a matching recomputation | Accept if within scope and budget. Route overflow to a linked stage. Mark the result as verified only under the stated inputs and rules. |

When the parent changes, invalidate affected descendants and review their links against the new state. A sibling with independent inputs keeps its original state. An attached observation may change which claim deserves review next.

### Proposed control flow

```text
explore(frontier, stage, remainingCalls)
    if frontier is empty
        return recorded outcomes

    next = empty list
    for parent in frontier
        if parent is closed or at level six
            record stop or link remaining work to a new stage
            continue
        proposals = proposeAndRegister(parent, stage, remainingCalls)
        for proposal in proposals
            if no review call remains
                record unsent with reason
                continue
            review = requestDirectionReview(parent, proposal, remainingCalls)
            action = evaluate(parent, proposal, review, stage)
            record input, review or failure, action, changes and reason
            if action is advance
                add the child built from this parent to next
            otherwise
                retain the alternative, check, hold or continuation
    return explore(next, stage, remainingCalls)
```

The budget is shared and decreases before each model call, including proposal generation, failed calls and any permitted retry. A registration must succeed before sending. These bookkeeping checks precede the model. The substantive decision on the candidate follows the model review. Store the first review even if a later one disagrees. Hold disagreement for resolution. Do not turn a retry into a child.

Apply the [project limits](https://github.com/661818yijack/666/blob/80e262310e296c9a79d6a8d8bc142de79a85aba8/docs/666-project-v0.2.md) to accepted states. Keep at most six active elements per stage, provisionally six alternatives per parent, and six links per path. Preserve overflow in a linked stage. Require a separate budget to resume it. Track repeated states on the current path so a cycle does not consume levels. The user retains the final decision.

## 4. Evidence from primary research

| Source | What the authors found or proposed | Implication for 666 |
| --- | --- | --- |
| [Kıcıman et al., Tables 4 and 6](https://arxiv.org/pdf/2305.00050) | On 475 known edges in one benchmark, GPT-4 selected the direction with 96.2% accuracy under one prompt. On a separate 100-pair sample from the same domain, half without edges, precision was 0.74 and recall 0.58. | These are different tasks and measures. Give the reviewer the option to find no direct relationship. |
| [Pan et al., Logic-LM, Table 3](https://aclanthology.org/2023.findings-emnlp.248.pdf) | A language model translated text into a formal representation before a solver ran. On Logical Deduction with GPT-4, 100% ran and 87.6% were correct. | Check the binding between the words and the rule. Successful execution alone cannot validate that binding. |
| [Yao et al., Tree of Thoughts, section 4.1](https://papers.nips.cc/paper/2023/file/271db9922b8d1f4dd7aaef84ed5ac703-Paper-Conference.pdf) | Retaining one candidate solved 45% of the Game of 24 puzzles. Retaining five solved 74%. | Search width can matter. This arithmetic task cannot establish an optimal width for 666. |
| [Stechly et al., Table 2](https://proceedings.iclr.cc/paper_files/paper/2025/file/f3c5e56274140e0420baa3916c529210-Paper-Conference.pdf) | In one Game of 24 evaluation, GPT-4 accepted 320 of 3,071 invalid answers and rejected 213 of 1,029 valid answers. | Keep rejected links available for audit. Count both kinds of mistake. |
| [Kambhampati et al., LLM-Modulo, section 3](https://arxiv.org/pdf/2402.01817) | The position paper proposes combining model suggestions with external checks. The guarantees depend on the checks available. | Specify exactly which facts an evaluator can verify. Retain the rest as unresolved or conditional. |

## 5. Two feasibility checks

### A · Can a reviewer distinguish direction, and can the function traverse the right path?

We adapted the [controlled order example](https://github.com/661818yijack/666/blob/80e262310e296c9a79d6a8d8bc142de79a85aba8/tests/s045-fixtures.test.mjs). We froze 24 proposals, expected labels and two shuffled orders. Two isolated sessions of the same model family each returned one batch of 24 reviews. Neither received the expected labels. The review fields were ID, relationship and basis. The expected labels were used only for comparison after evaluation.

Both reviewers agreed on all 24 classifications and matched the prepared labels. They saw the same rules. Six relationships were reused in both directions, and six items changed the requested direction. These are correlated examples. The counts do not estimate accuracy on new tasks.

| Prepared group | Items | Observed routing |
| --- | ---: | --- |
| Six forward and six reverse links | 12 | All 12 advanced in their requested directions. |
| Requests facing the wrong way | 6 | All six stayed out of the active path. |
| Separate language examples adapted from project cases | 6 | One candidate sibling, one check, one repeat, one new objective and two unknowns. No depth increase. |

The evaluator used a fixed mapping of state descriptions to positions and six functions for export, import, filtering, summing, threshold and release. It checked adjacency in the appropriate orientation and recomputed the result with a different export setting. The state mapping and business rules came from the fixture. The evaluator did not learn them from text.

| State | Omit status | Keep status |
| --- | --- | --- |
| 0 · Export option | Omit | Keep |
| 1 · Exported statuses | Both absent | Active and cancelled |
| 2 · Imported statuses | Both active | Active and cancelled |
| 3 · IDs included | A and B | A |
| 4 · Sum | RM130 | RM100 |
| 5 · Alert above RM120 | On | Off |
| 6 · Batch | Held | Released |

The recursive replay examined nine candidates in each direction and advanced six. The six language examples were classified separately. The reviewers had already returned their batches before replay. Changing the input demonstrated sensitivity under the supplied rules. It did not establish the cause of a historical incident.

### What did the model add?

Rules alone accepted the same 12 links, rejected the same six reversed requests and left the six language examples unverified. Review gave those six items distinct destinations. With these inputs, adding review produced no measured improvement in the number of correctly admitted links. A rule that simply accepted every candidate would have admitted all 24, including the six direction errors.

On copies of Q04 we changed both reviews to call the export setting a downstream effect of missing exported statuses. The direction check alone would have allowed that claim. The independent adjacency check rejected it. This was a deliberate fault, separate from the observed answers.

### B · Can each review precede the next recursive step?

We used four fixed proposals in a new cost example. Each request went to a fresh reviewer only after the prior step advanced. The coordinator transferred the visible JSON reply. A local function evaluated it against the parent state and a preassigned field. This exercised sequential dispatch. It did not generate new proposals.

| Attempt | Proposed change | Model review | Function result | Depth |
| --- | --- | --- | --- | ---: |
| C1 | 18 jobs at RM4 each | Effect | 18 × 4 gives RM72 gross | 1 |
| C2 | Apply an RM10 credit | Effect | 72 − 10 gives RM62 net | 2 |
| C3 | Review applies above RM60 | Effect | 62 exceeds 60, so review is required | 3 |
| C4 | Approval will arrive within an hour | Unknown | Hold. No staffing, decision or timing rule establishes approval. | 3 |

On a copy of C4, we forced the review to say effect. The function still held at three because there was no rule for the prediction. The state stayed unchanged. A required review does not establish its outcome or duration.

The [evidence file](https://github.com/661818yijack/666/blob/main/tests/research/direction-review.json) contains the prepared cases, instructions, order, key, individual reviews, decisions, sequential states and separate fault checks. Two batch responses and four single responses yielded six review calls in total. The model build and sampling settings were unavailable. We measured neither cost nor a time advantage.

## 6. What to test next

The order is feasible for the cases examined. The outstanding question is where review improves the result enough to justify an extra model call.

Use held-out cases with independent labels for the immediate parent, relationship and reason to stop. Give the same candidate set to rules alone, model review followed by rules, and rules followed by review where both can run. Keep the total budget and evidence fixed. Record valid links lost, invalid links admitted, correct placement of siblings and checks, unresolved cases, time and calls. Compare the final decisions separately from the count of levels.

Start with EXP-001 and EXP-004. Ask whether a wrong revision explains a missed document or competes with it as a cause of bad approval. Ask where screening one dispute becomes allocating a weekly slot across several. A useful reviewer must preserve those distinctions on unfamiliar wording, even when the path ends early.

Keep Stage 4.5 as the failure record. The production flow, the ten requirements, the six views and the Stage 5 answer pairs are unchanged.
