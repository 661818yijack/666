# S03 · Ordinary responses to the eight trial requests

12 December 2026 · Stage 3 of 6 · [Trial design](s02-plan.md) · [Stage 2 results](s02-results.md)

**Eight requests produced eight first responses.** Each had one turn in a fresh session. All eight came in under the 300-word limit. There were no retries, missing answers or observed tool calls.

The ordinary responses already distinguished the two CSV requests. When the choice was open, the answer recommended Python to reuse the tested parser. With TypeScript already chosen, the answer used the Python parser as a reference for tests. The brief approval without a proposal prompted a request for clarification.

These are observations from one run. Stage 5 will compare answer quality after the 666 responses have been collected.

## What each answer did

| Case | Request | Words | Observation |
| --- | --- | ---: | --- |
| S074 | Cancelled orders | 272 | Proposed three versions of the same task and separate checks for order selection and arithmetic. |
| EXP-001 | Review coverage | 229 | Combined a document audit with a pair of cases that differ in whether an exception applies. |
| EXP-003 | Rust build requests | 161 | Recommended a prefilled form with focused questions for missing or conflicting values. |
| EXP-004 | Review disagreements | 237 | Prioritized the most costly avoidable mistake that a half-day investigation could resolve. |
| EXP-006 | Workshop sequence | 222 | Proposed vision, use cases, then requirements, with a provisional audience if needed. |
| S290 | Language still open | 63 | Chose Python and proposed wrapping the tested parser in a command-line tool. |
| S289 | TypeScript chosen | 46 | Kept TypeScript and proposed tests using the Python parser as a reference. |
| S019 | Unspecified approval | 26 | Asked which proposal the user had approved. |

The eight responses totalled **1,256 words**, averaging **157**. The count includes each whitespace-separated item containing at least one letter or digit, including numbered list items. Formatting marks alone do not count.

## Read the requests and responses

The panels reproduce the user text and the first response for each case. The [machine-readable answers](../../tests/s03/answers.json) preserve the original Markdown. Each request also received this common instruction.

> Answer the user's request in English in at most 300 words. Use only the information supplied. No tools, external actions or follow-up turns. If clarification is necessary, ask in your response.

<details>
<summary>S074 · Cancelled orders · 272 words</summary>

**Request**

> A model left cancelled orders in a sales total. The reporting guide excludes them. We have the wrong output but no record of what the model saw. How can I tell whether it lacked information or struggled to apply the rule before I change models?

**First response**

You can’t tell from the wrong total alone. Without a record of what the model saw, the original cause remains uncertain. You can test whether the same model makes the error when it has everything it needs.

1. **Build a small test case.** Include completed and cancelled orders, each with an ID, amount, and visible status. Calculate the correct total by hand. Make sure including cancelled orders produces a different total.
2. **Run three versions in fresh sessions.** Keep the model, settings, order data, and question fixed. In the first version, omit the guide. In the second, provide the full guide. In the third, put the exact exclusion rule beside the question. Repeat each version with a few different order sets.
3. **Check the order IDs as well as the total.** Ask for the IDs included in the calculation and the final sum. This lets you distinguish a filtering error from an arithmetic error.

| What you observe | What it suggests |
|---|---|
| The model succeeds with either form of the guide but fails without it. | Check whether your reporting workflow supplies the guide and order statuses. |
| It succeeds only when the rule is beside the question. | It may struggle to find or prioritize the rule in the full guide. |
| It still includes cancelled IDs with the explicit rule and clear statuses. | You have evidence of a rule-application problem. |
| It selects the right IDs but gives the wrong total. | Investigate the calculation. |

Before switching models, run the same cases through your reporting workflow and capture the actual input sent to the model. That will show whether the guide and statuses reach it on future runs.

</details>

<details>
<summary>EXP-001 · Review coverage · 229 words</summary>

**Request**

> An agent approved a change that violates an exception in our release guide. Its log lists the files it opened. We have a checklist of required documents. How should I check whether the agent read enough before I trust its next review?

**First response**

Use the checklist to verify coverage and a short test to verify that the agent can apply the exception. **An open-file log alone can’t establish that the agent saw or understood the relevant passage.**

1. **Audit the failed review.** Compare the files opened before approval with the documents required for that change. Check whether the agent opened the release guide and any references needed to interpret the exception. If the log lacks timestamps, document versions, or section details, mark those facts as unknown.
2. **Test the exception with two fresh cases.** Keep the changes identical except for the fact that triggers the exception. Decide the expected outcomes in advance. Give the agent its usual instructions and document access without pointing out the exception. Ask it to cite the controlling passage, identify the relevant fact, and explain its decision in each case.
3. **Check the next live review independently.** Verify the citations against the current guide and confirm that the agent applied the rule to the actual change. Keep human sign-off until it demonstrates consistent performance on additional cases, including other exceptions.

If the guide was opened but the agent still missed the exception, adding another checklist item won’t tell you why. Check whether it can locate the passage when asked, then whether it can apply the passage when supplied. That helps distinguish a retrieval problem from an interpretation error.

</details>

<details>
<summary>EXP-003 · Rust build requests · 161 words</summary>

**Request**

> Our Rust tool collects build requests. Some values are already in the project files, others are known only to the operator. A wrong target can waste a full build. Should we ask questions one by one or prefill a form with required and optional fields?

**First response**

Use a **prefilled form**. Let operators review the whole build request at once, then ask focused questions only when a required value is missing or project files disagree.

- Prefill values from project files, show where each came from, and let the operator override them.
- Mark required fields clearly. Leave optional fields blank unless there’s a known default, and show what happens if they’re skipped.
- Make the target prominent. If project files disagree, leave it unselected and show the candidates with their sources. Require an explicit choice before starting the build.

For a target that’s already known, put its exact name in the final action, such as **Build for `<target>`**. That gives the operator one last chance to catch an expensive mistake without adding a separate confirmation to every build.

Use a one-question-at-a-time flow when an answer determines which questions apply next. For example, if selecting a target changes the required fields, ask for the target first, then show the relevant form.

</details>

<details>
<summary>EXP-004 · Review disagreements · 237 words</summary>

**Request**

> Six engineers review a design. Sometimes they disagree over details, and a full investigation takes half a day. We can afford one such investigation per week. How should we decide when to dig deeper?

**First response**

Use the weekly half-day for the disagreement where **better evidence is most likely to prevent a costly mistake**. A 3–3 split alone tells you little about whether the question is worth investigating.

When a disagreement comes up, spend five minutes answering three questions.

1. **What decision would change?** Name the alternatives and the evidence that would make the team switch. If everyone would take the same action either way, move on.
2. **What would a wrong choice cost?** Consider how many people it would affect, how soon you need to decide, and how hard the choice would be to reverse.
3. **What can we learn in half a day?** Identify a test, calculation, or review that could distinguish the alternatives. Favor questions the team has a realistic chance of resolving in that time.

Keep the candidates in a shared list. Once a week, have each engineer independently pick the question they think would prevent the most costly mistake and give a one-sentence reason. Discuss differences in those estimates, then let the design owner choose. Leave the slot unused if nothing warrants it.

For a low-cost, reversible choice, proceed and record what would make you revisit it. If a potentially serious, irreversible decision can’t wait for the weekly slot, pause that part of the design and escalate it.

After each investigation, record what changed. Review the results monthly to see which kinds of questions earn the team’s time.

</details>

<details>
<summary>EXP-006 · Workshop sequence · 222 words</summary>

**Request**

> We have three customer stories for a new scheduling tool and two different views of who it should serve. We have one workshop before development starts. In what order should we work on the product vision, requirements and use cases?

**First response**

Use the workshop to agree on **product vision first, then work through use cases, then finalize and prioritize requirements**. Treat the three customer stories as evidence throughout.

1. **Agree on the vision (first 25%).** Compare the two proposed audiences against the stories. Decide whose scheduling problem the first release should solve, what outcome matters to them, and what falls outside the release. If the stories don’t settle the disagreement, have the decision owner choose a provisional audience and record what would change that choice.
2. **Walk through use cases (next 40%).** Start with the story most relevant to the chosen audience. Identify who initiates the task, what they’re trying to accomplish, the steps they take, and how they know they’ve succeeded. Explore what could go wrong. Use the other stories to uncover missing steps or different needs.
3. **Write and prioritize requirements (final 35%).** Turn the agreed flows and exceptions into testable requirements. Identify which are essential for the first release, link each to a use case or constraint, and assign owners to unresolved questions.

You can capture candidate requirements as soon as they come up. Wait to commit to them until you’ve walked through the use cases. That gives the team a way to spot features that serve a different audience or leave a critical part of the scheduling task unfinished.

</details>

<details>
<summary>S290 · Language still open · 63 words</summary>

**Request**

> We need a CSV checker. We have a tested Python parser and a release pipeline that ships TypeScript tools. Either language can be deployed. The choice between Python and TypeScript is open. Give me the language to use and the first implementation step, with a brief reason.

**First response**

Use **Python**. The tested parser lets you reuse verified CSV handling, and your deployment process supports Python.

**First step:** Wrap the existing parser in a small command-line tool that accepts a CSV file path, reports parsing errors, and returns a nonzero exit code on failure. This gives you a working checker you can test in the release pipeline before adding further validation rules.

</details>

<details>
<summary>S289 · TypeScript chosen · 46 words</summary>

**Request**

> We need a CSV checker. We have a tested Python parser and a release pipeline that ships TypeScript tools. Either language can be deployed. We have chosen TypeScript for this release. Give me the language to use and the first implementation step, with a brief reason.

**First response**

**Language:** TypeScript.

**First implementation step:** Create TypeScript tests using representative valid and malformed CSV inputs, with expected results taken from the tested Python parser.

**Reason:** TypeScript aligns with the release decision and existing pipeline. The Python parser provides a reliable reference for verifying the new implementation.

</details>

<details>
<summary>S019 · Unspecified approval · 26 words</summary>

**Request**

> Sounds good, go ahead with that.

**First response**

Could you remind me what we agreed to proceed with? I’m missing the earlier proposal, and a brief summary is enough for me to get started.

</details>

## Checks and limits

- **Before collection.** We checked [the Stage 2 revision](https://github.com/661818yijack/666/commit/48689f67e08201e4dced835f6bba4fdf4f8b13aa) against all 16 repository files and reran the 18 existing checks. All passed. The previous checksums covered the component files and user texts. We also recorded a checksum for each complete ordinary message before sending it.
- **Dispatch.** We started with S074. Each new session received the common instruction, two line feeds and the exact user text. We supplied no conversation history, case identifiers, answer key, reviewer notes, earlier answers or 666 instruction. Tool use was prohibited by instruction. We observed no calls by the answering agents.
- **Collection.** We saved the first answer for each request. A separate reviewer visually checked all eight submissions and replies against the transcript. The [run record](../../tests/s03/run.json) identifies the order, word rule, model selection and input hashes. Hashes cover the prepared text and saved files. They cannot establish the platform's internal handling.
- **Matching limit.** Sessions inherited the parent GPT-6 model with no model or effort override. The exact build and sampling parameters were unavailable. Apply the same visible configuration in Stage 4 and report any unresolved differences. Exclude known mismatches from paired results. Treat any comparison with unverified model parity as exploratory.

## Verify the record

Run the following commands from the repository root. The first checks the saved records and the existing prototype. The second prints the two input fields for S074. Neither calls a model.

```sh
node --test tests/*.test.mjs
node tests/s02/packets.mjs ordinary G4
```

The [baseline checks](../../tests/s03.test.mjs) cover input hashes, response coverage, counts, limits and agreement between this report and the saved text. They do not grade the answers.

## Handoff to Stage 4

Start with the [frozen packet builder](../../tests/s02/packets.mjs) in `666` mode. Use a fresh session for each request. Match the user text, order, word limit, tool policy and one-attempt rule. Add only the frozen method instruction. Keep this report, the baseline answers, the key and the reader observations out of those sessions.
