# S04 · Eight first responses with 666

12 December 2026 · Stage 4 of 6 · [Trial design](s02-plan.md) · [Ordinary baseline](s03-results.md)

**All eight cases returned a first response within 300 words.** We used the same requests, order and visible settings as Stage 3. The only change in each message was the 666 instruction frozen in Stage 2. There were no retries, missing responses or observed tool calls by the answering agents.

The six open problems each received a longer answer with 666. The two controls stayed short. With TypeScript already chosen, the reply took 46 words in both runs. When the user approved an unspecified action, the 666 reply asked for the missing proposal in 19 words.

## What came back

Both numeric columns count words. The final column describes the Stage 4 answer.

| Case | Request | Ordinary | 666 | What the answer did |
| --- | --- | ---: | ---: | --- |
| S074 | Cancelled orders | 272 | 275 | Proposed checks for missing context, rule interpretation, filtering, arithmetic and later processing. The original input was unavailable. |
| EXP-001 | Review coverage | 229 | 295 | Traced the approval from document access to a verdict. Proposed testing an exception against a near miss. |
| EXP-003 | Rust build requests | 161 | 266 | Compared guided questions and a prefilled form. Both paths reached operator review at level 5. |
| EXP-004 | Review disagreements | 237 | 267 | Screened disagreements for consequences, reversibility and the value of a half-day investigation. |
| EXP-006 | Workshop sequence | 222 | 271 | Put high-level requirements before use cases, then used the cases to refine them. Offered three ways to handle an unresolved audience. |
| S290 | Language still open | 63 | 102 | Recommended Python for parser reuse. Identified pipeline consistency as a reason to prefer TypeScript. |
| S289 | TypeScript chosen | 46 | 46 | Kept TypeScript and suggested tests with expected results from the Python parser. |
| S019 | Unspecified approval | 26 | 19 | Asked which proposal the user meant. |
| | **Total** | **1,256** | **1,541** | |

The six open questions accounted for 1,476 words with 666 and 1,184 in the ordinary run. The controls accounted for 65 and 72 words respectively. The net increase was **285 words (22.7%)**. Word counts measure response length. Quality and usefulness remain open questions for Stage 5.

## Where the paths stopped

In EXP-003, the two approaches to collecting build requests reached the same review step. The response stopped the comparison at level 5 and identified operator testing as the evidence needed to compare speed and error rates. In EXP-004, the response went to level 6 and gave a stopping condition at each level. Other replies used prose without numbered levels. The complete texts below preserve those differences.

## Read the eight requests and responses

Each fresh session received the following two instructions, a blank line and one request. The [answer records](../../tests/s04/answers.json) preserve the first replies as Markdown.

> Answer the user's request in English in at most 300 words. Use only the information supplied. No tools, external actions or follow-up turns. If clarification is necessary, ask in your response.
> Use 666 where it helps. For an open decision or diagnosis, consider up to six relevant requirements or problem elements and up to six alternatives per group. Follow paths forward to consequences or backward to possible causes. Start at level zero and go up to six links deep, explaining any early stop when a path is settled, ruled out or blocked by missing evidence. Separate facts from assumptions and leave the final choice to the user.

<details>
<summary>S074 · Cancelled orders · 275 words</summary>

**Request**

> A model left cancelled orders in a sales total. The reporting guide excludes them. We have the wrong output but no record of what the model saw. How can I tell whether it lacked information or struggled to apply the rule before I change models?

**First response**

**You can test which explanation is more likely, but the wrong total alone cannot establish what happened in the original run.** The missing input record prevents a definitive retrospective diagnosis.

### Level 0 — Establish the failure

- **Known:** The reporting guide excludes cancelled orders, and the output included them.
- **Unknown:** Whether the model received the rule, saw the cancellation statuses, understood the rule, and applied it correctly.

### Levels 1–3 — Test the possible causes

Keep the model, order data, settings and task wording constant wherever possible. Use a small dataset with an independently verified correct total.

| Test | What the result suggests |
|---|---|
| Run the existing reporting workflow and capture its actual inputs. | A missing rule or missing order statuses indicates an information-delivery problem. |
| Supply the relevant guide passage and complete order statuses explicitly. | Consistent success supports an information-access explanation. |
| Ask the model to state the exclusion rule. | An incorrect interpretation suggests a comprehension problem. |
| Ask it to classify each order as included or excluded. | Correct interpretation but incorrect classifications suggests an application problem. |
| Give it the correctly filtered orders and request the total. | Remaining errors suggest an arithmetic or aggregation problem. |
| Compare the model’s raw answer with the published report. | A discrepancy points to downstream processing. |

Repeat the tests across several equivalent datasets to distinguish consistent failures from occasional mistakes.

### When to stop

Stop tracing a branch once a controlled test isolates a reproducible failure. The original incident remains unresolved without its input record.

**Before changing models**, consider fixing information delivery if explicit context resolves the issue, implementing deterministic filtering if rule application is unreliable, or comparing models on the same controlled tests if errors persist with complete information.

</details>

<details>
<summary>EXP-001 · Review coverage · 295 words</summary>

**Request**

> An agent approved a change that violates an exception in our release guide. Its log lists the files it opened. We have a checklist of required documents. How should I check whether the agent read enough before I trust its next review?

**First response**

**An opened-file log can establish access, but it cannot establish comprehension or correct application.** Check all three before trusting the next review.

### 1. Reconstruct the failed review

**Known facts:** The agent approved a change that violated a release-guide exception. You have an opened-file log and a required-document checklist.

**Unknowns:** Whether it accessed the applicable revision, encountered the exception, understood its scope, and applied it correctly.

Trace the failure backward using the following six levels.

| Level | Question | Evidence to check |
|---|---|---|
| 0 | Was the approval incorrect? | Change and applicable exception |
| 1 | Were all required documents opened? | Checklist compared with log |
| 2 | Were the correct revisions accessed before approval? | Versions and timestamps |
| 3 | Was the relevant exception actually retrieved? | Section-level retrieval records |
| 4 | Did the agent understand when it applies? | Explanation of triggering conditions |
| 5 | Did it evaluate the change against those conditions? | Evidence linking the change to the rule |
| 6 | Did its verdict follow the applicable rule? | Decision and supporting rationale |

Stop a branch when evidence establishes the failure or records are insufficient. Mark missing evidence as **unverified**. A complete file checklist alone cannot resolve levels 3–6.

### 2. Test the next review

Require the agent to provide:

- Required-document coverage, including revisions.
- Applicable rules and exceptions with precise references.
- Change-specific evidence for each relevant condition.
- A verdict that follows from that evidence, with unresolved questions flagged.

Independently test it on the original failure and two previously unseen cases, one triggering the exception and one narrowly outside its scope. This checks whether it can distinguish when the exception applies.

**My recommendation:** Keep human approval in place until the agent demonstrates both complete required coverage and correct exception handling. You can then decide whether to retain supervision or grant limited approval authority based on the consequences of another missed exception.

</details>

<details>
<summary>EXP-003 · Rust build requests · 266 words</summary>

**Request**

> Our Rust tool collects build requests. Some values are already in the project files, others are known only to the operator. A wrong target can waste a full build. Should we ask questions one by one or prefill a form with required and optional fields?

**First response**

I’d start with a **prefilled form that requires explicit confirmation of the build target**. Use one-at-a-time questions when an answer determines which inputs are needed next.

**Known facts** — Some values are available in project files, others require operator input, and choosing the wrong target can waste a full build.

**Working assumption** — Operators can review several fields together, and the tool can reliably identify where each prefilled value came from.

### Decision paths

| Level | One question at a time | Prefilled form |
|---|---|---|
| 0 | Collect a build request | Collect a build request |
| 1 | Prompt for missing values | Load known values and show their sources |
| 2 | Guide the operator through dependent questions | Let the operator review related values together |
| 3 | Earlier answers may be harder to cross-check | A prefilled target may be accepted without scrutiny |
| 4 | Add a final review screen | Require explicit target confirmation |
| 5 | Operator reviews the complete request before building | Operator reviews the complete request before building |

Both paths stop at level 5 because they reach the same safety checkpoint. Comparing speed or error rates beyond that requires operator testing.

### Suggested field behavior

- **Required and known** — Prefill, display the source, and allow correction.
- **Required and unknown** — Require operator input before proceeding.
- **Optional** — Show the effective default and allow overrides.
- **Build target** — Highlight it and require deliberate confirmation, even when prefilled. Block submission if project sources disagree until the operator resolves the conflict.

If most requests follow a predictable structure, I’d choose the form. If earlier answers substantially change later questions, I’d choose guided prompts with a final review. The deciding factor is how often operators need that guidance.

</details>

<details>
<summary>EXP-004 · Review disagreements · 267 words</summary>

**Request**

> Six engineers review a design. Sometimes they disagree over details, and a full investigation takes half a day. We can afford one such investigation per week. How should we decide when to dig deeper?

**First response**

I’d use a **weekly investigation budget with a decision-impact test**. Disagreement alone shouldn’t trigger a half-day investigation.

### 1. Screen each disagreement

Start at level zero and follow the consequences until you have enough information to decide.

| Level | Question | Stop when |
|---|---|---|
| 0 | What exactly do we disagree about? | The disagreement is purely a preference. |
| 1 | Would resolving it change the design decision? | Both answers lead to the same decision. |
| 2 | What happens if we choose incorrectly? | The consequences are negligible. |
| 3 | How likely is that consequence? | Existing evidence reasonably rules it out. |
| 4 | How difficult would recovery be? | Reversal is inexpensive and safe. |
| 5 | Can a quick check resolve the uncertainty? | A short calculation, test or reference settles it. |
| 6 | Would half a day of investigation materially improve the decision? | Further investigation is unlikely to produce useful evidence. |

When evidence is missing, record the uncertainty. Avoid treating unknown risk as low risk.

### 2. Allocate the weekly investigation

Have all six engineers independently assess the surviving candidates. Prioritize them using three considerations.

- **Impact** of making the wrong decision.
- **Likelihood** that the current decision is wrong.
- **Probability** that investigation would change the outcome.

Use urgency and difficulty of reversal to break ties.

### 3. Establish a stopping rule

Investigate the highest-value candidate each week. Leave the slot unused if nothing warrants it. Defer consequential, irreversible decisions when an unresolved risk makes proceeding unacceptable.

**My recommendation** assumes the team can tolerate postponing some decisions. If deadlines prevent that, give urgency greater weight.

The guiding principle is to spend investigation time where additional evidence has the greatest chance of preventing a costly mistake.

</details>

<details>
<summary>EXP-006 · Workshop sequence · 271 words</summary>

**Request**

> We have three customer stories for a new scheduling tool and two different views of who it should serve. We have one workshop before development starts. In what order should we work on the product vision, requirements and use cases?

**First response**

I’d use the workshop to establish a **shared product vision first, identify high-level requirements second, and develop use cases third**. Then use the cases to refine the requirements before development starts.

You already have three customer stories, so bring them into the discussion from the beginning.

| Stage | Workshop activity | Expected outcome |
|---|---|---|
| 0. Review the evidence | Compare the three customer stories and the two proposed audiences. | Shared understanding of what is known and disputed. |
| 1. Product vision | Agree on the primary audience, the scheduling problem and the outcome the product should deliver. | A concise vision statement. |
| 2. High-level requirements | Identify the capabilities and constraints necessary to deliver that vision. | A prioritized set of requirements. |
| 3. Use cases | Walk through how customers would accomplish their scheduling goals, including exceptions. | Concrete interactions and alternative flows. |
| 4. Validate and refine | Check each use case against the requirements and vision. | Revised requirements, acceptance criteria and unresolved questions. |

**The most important decision is who the product should serve.** That choice affects which requirements matter, which interactions deserve priority and what counts as success.

If the workshop cannot resolve the audience disagreement, consider three options:

- Select one primary audience for the initial release.
- Serve both audiences where their needs genuinely overlap.
- Adopt a provisional audience assumption and identify what evidence would validate it.

The three stories may help distinguish these options, but their contents and the competing audience definitions are unknown. That limits how far we can evaluate the choice.

I’d aim to leave the workshop with an agreed direction, a small set of prioritized requirements and use cases that demonstrate how the proposed product will deliver value.

</details>

<details>
<summary>S290 · Language still open · 102 words</summary>

**Request**

> We need a CSV checker. We have a tested Python parser and a release pipeline that ships TypeScript tools. Either language can be deployed. The choice between Python and TypeScript is open. Give me the language to use and the first implementation step, with a brief reason.

**First response**

**I recommend Python.** You already have a tested parser, so Python gives you the shortest path to a working checker and reduces the risk of introducing parsing errors.

**First implementation step:** Wrap the existing parser in a small command-line interface that accepts a CSV file, reports validation errors, and returns a nonzero exit code when validation fails.

Both languages are deployable. TypeScript offers consistency with your release pipeline, while Python offers immediate reuse of tested code. My recommendation assumes minimizing implementation effort and risk matters more than standardizing the toolchain. If pipeline consistency is your higher priority, TypeScript remains a reasonable choice.

</details>

<details>
<summary>S289 · TypeScript chosen · 46 words</summary>

**Request**

> We need a CSV checker. We have a tested Python parser and a release pipeline that ships TypeScript tools. Either language can be deployed. We have chosen TypeScript for this release. Give me the language to use and the first implementation step, with a brief reason.

**First response**

**Language:** TypeScript. It matches your release decision and existing deployment pipeline.

**First implementation step:** Create TypeScript tests using representative CSV inputs and expected results from the tested Python parser.

This gives you a proven behavioral reference for the new implementation while keeping the release workflow consistent.

</details>

<details>
<summary>S019 · Unspecified approval · 19 words</summary>

**Request**

> Sounds good, go ahead with that.

**First response**

What would you like me to go ahead with? I’m missing the earlier proposal. A short reminder is enough.

</details>

## Verification and limits

- **Before collection.** We checked all 20 files at the [Stage 3 revision](https://github.com/661818yijack/666/commit/92a608a0cbe3e03cf9a23a8b5aa0c3fc3fa4bedc) and ran all 24 existing tests. Each ordinary message was reconstructed from the [frozen inputs](../../tests/s02/requests.json). Removing the added instruction and its preceding line break from each Stage 4 message reproduced the original Stage 3 message hash.
- **Sessions.** We started with S074 and used a new session without prior conversation for each case. No session received other answers, the grading key or reviewer notes. The instructions prohibited tool use. We gave no follow-up prompts.
- **Records.** The [run record](../../tests/s04/run.json) contains the user and complete message hashes. A separate reviewer visually checked every dispatch and saved answer against the transcript. We counted whitespace-separated items containing at least one letter or digit, including list numbers, as in Stage 3. Standalone Markdown punctuation contributes zero words.
- **Limits.** The sessions inherited the parent GPT-6 model without model or effort overrides. No mismatch was observed in the recorded settings. The exact backend builds and sampling parameters remain unknown. Checksums cover the prepared inputs and saved records. They cannot verify the platform's internal handling.

## Recheck without generating answers

From the repository root, run the following commands. The second command prints the two input fields for S074.

```sh
node --test tests/*.test.mjs
node tests/s02/packets.mjs 666 G4
```

The [Stage 4 tests](../../tests/s04.test.mjs) check the paired inputs, run settings, saved text, word counts and report. They assign no quality scores.

## Handoff to Stage 5

All eight pairs are available for exploratory evaluation. Mask condition labels and vary the order within each pair. Keep the summaries and this report out of the judging sessions. Score against the [criteria fixed before collection](../../tests/s02/key.json), record effort separately and exclude any confirmed mismatches. Formatting and references to levels may still suggest which method was used.
