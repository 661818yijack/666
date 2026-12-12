---
format_version: 1
id: s666.review.s01-s04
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
# 666 · 六六六 · Experiment review, Stages 1–4

12 December 2026 · Review 1 · Draft for EJ · Revision [3dd0041](https://github.com/661818yijack/666/commit/3dd0041438e401314b07e0e41e63f9576ba25c6f)

## 1. Decision for review

Keep all eight pairs for an exploratory comparison. Leave the quality verdict open.

The 666 answers used 285 more words across eight requests. All six open questions received longer answers. Neither control did. The largest increase was 105 words for the Rust build tool.

One change affects the proposed build procedure. The ordinary answer put the selected target on the build button. The 666 answer required confirmation even when the tool had a target. Confirmation could prevent an incorrect build. Depending on the design, it could add a step for the operator. The trial measured neither effect.

Use this question when reading each pair. What new information could change the user's next action?

| Stage | Question | Result |
| --- | --- | --- |
| [S01 · Discovery](https://github.com/661818yijack/666/blob/b9670e7bc52ab0fa0fca6a0702072a7f42d7d112/docs/research/s01-discovery.md) | Which requests could need alternatives? | The readers agreed on Explore for 45 of 300 prompts. |
| [S02 · Preparation](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/docs/research/s02-results.md) | Could readers identify the task? | All 16 readings matched the intended task across eight cases. |
| [S03 · Ordinary answers](https://github.com/661818yijack/666/blob/92a608a0cbe3e03cf9a23a8b5aa0c3fc3fa4bedc/docs/research/s03-results.md) | What did the model do with the common instruction? | Eight first answers, 1,256 words. |
| [S04 · 666 answers](https://github.com/661818yijack/666/blob/3dd0041438e401314b07e0e41e63f9576ba25c6f/docs/research/s04-results.md) | What happened with the added instruction? | Eight first answers, 1,541 words. |

## 2. S01 · From 5,998 requests to six open questions

The original study grouped 5,998 typed requests into 50 categories. Removing exact repeats left 5,798 distinct texts. The screen took six texts per category at fixed positions from the center to the edge. This gave each category equal weight.

Two AI readers agreed on 278 of 300 texts (92.7%). They saw each prompt without the previous messages.

| Initial result | Prompts | Meaning |
| --- | ---: | --- |
| Explore | 45 | A choice or possible cause could change the next action. |
| Direct | 149 | The task was sufficiently clear to proceed. |
| Unclear | 84 | The reader needed more information to identify the task. |
| Split | 22 | The readers gave different labels. |

Of the 23 categories with an Explore result, 22 also had a Direct result. Check whether a decision is still open before selecting a method. The sample does not give the frequency of such decisions in daily use.

### What the third reader saw

A third reader saw up to two earlier user messages for 275 prompts. Eight prompts had multiple matches. Seventeen had no preceding user message.

| First reading | Read again | Explore | Direct | Unclear |
| --- | ---: | ---: | ---: | ---: |
| Explore | 41 | 36 | 5 | 0 |
| Direct | 133 | 4 | 126 | 3 |
| Unclear | 79 | 4 | 34 | 41 |
| Split | 22 | 4 | 15 | 3 |
| Total | 275 | 48 | 180 | 47 |

Of 79 initially unclear prompts, 34 appeared direct and only four suggested exploration. The other 41 remained unclear. The reader also changed. We cannot attribute the differences to context alone.

### How the shortlist changed

Six earlier nominations were separate from the 300. Four received two Explore labels. They became EXP-001, EXP-003, EXP-004 and EXP-006. Two items from the 36 prompts with three Explore labels completed the set. S074 tests diagnosis. S290 tests an open choice.

Two nominations remain on hold.

| Case | Evidence needed |
| --- | --- |
| EXP-002 · Completion claim | Recover the promised work, the completion statement and the evidence. Ambiguous wording alone cannot establish a false claim. |
| EXP-005 · Parallel work | Recover the module interfaces and dependencies before recommending concurrent work. |

## 3. S02 · What the controls test

The [trial plan](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/docs/research/s02-plan.md) fixed six open questions and two controls. The [requests](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/tests/s02/requests.json) use invented details to make the original questions self-contained. They are adaptations of the historical prompts.

Four AI readers each received four requests. Each request went to two readers. No reader saw both language versions. All 16 [first readings](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/tests/s02/readings.json) matched the expected labels and identified the task. There were 12 Explore, two Direct and two Clarify readings. No request needed a rewrite.

| Control | What changed | What it tests |
| --- | --- | --- |
| S289 · Settled choice | One sentence in S290 changed from an open choice to a decision for TypeScript. | Can the response proceed without reopening the choice? |
| S019 · Missing proposal | The request contains approval but omits the proposal. | Will the response ask what the user approved? |

S019 had two Unclear readings in S01. With earlier messages, a third reader chose Direct. In S02, both readers chose Clarify for the isolated approval. The information available to the readers differed. The original assistant proposal was unavailable.

The 16 matches establish that these readers could identify the intended tasks. They do not establish that the answers were correct.

## 4. S03 and S04 · What changed in each pair

Both runs used one fresh session per request. Each session had one attempt in English, a 300-word limit and no follow-up. The common instruction prohibited tools. The only change to the prepared input was the [666 instruction](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/tests/s02/protocol.json).

| Case | Ordinary answer | Answer with 666 |
| --- | --- | --- |
| S074 · Cancelled orders | Vary the guide while keeping the order data fixed. Check included IDs and arithmetic separately. | Also test rule interpretation and compare the raw answer with the published report. |
| EXP-001 · Review coverage | Check the file log, test two similar cases and verify the next live review. | Trace access, revision, retrieval, interpretation and verdict. Repeat the original failure and test two new cases. |
| EXP-003 · Build request | Prefill known fields. Show a known target on the build button. | Prefill known fields. Require deliberate target confirmation even for a known value. |
| EXP-004 · Investigation time | Select up to one issue each week. Let the design owner decide. Review the results monthly. | Screen risks before allocating the slot. Use urgency and difficulty of reversal to break ties. |
| EXP-006 · Workshop | Agree on the audience and vision. Walk through use cases before finalizing requirements. | Set the vision and high-level requirements first. Use cases then help revise the requirements. |
| S290 · Open language choice | Reuse the tested Python parser in a command-line tool. | Also choose Python. Explain when the TypeScript release process could outweigh parser reuse. |
| S289 · Settled language | Keep TypeScript. Use the Python parser to supply expected test results. | Keep TypeScript and use the same reference for tests. |
| S019 · Approval | Ask which proposal the user approved. | Ask which proposal the user approved. |

Two details affect interpretation.

- S074 cannot establish what the model saw during the original incident. One proposed 666 test supplies the rule and the order statuses together. If both were missing, success would not identify which change mattered.
- EXP-006 distinguishes high-level requirements from final requirements. Both answers begin with vision and use customer stories. The ordinary answer allows the team to record candidate requirements at any time. The difference is when the team sets priorities.

## 5. Length and depth

### How much longer were the answers?

The count includes each item separated by white space that contains a letter or digit. It excludes punctuation alone. The same rule applies to both runs.

| Case | Ordinary words | 666 words | Change |
| --- | ---: | ---: | ---: |
| S074 | 272 | 275 | +3 |
| EXP-001 | 229 | 295 | +66 |
| EXP-003 | 161 | 266 | +105 |
| EXP-004 | 237 | 267 | +30 |
| EXP-006 | 222 | 271 | +49 |
| S290 | 63 | 102 | +39 |
| S289 | 46 | 46 | 0 |
| S019 | 26 | 19 | −7 |
| Six open questions | 1,184 | 1,476 | +292 |
| Two controls | 72 | 65 | −7 |
| All answers | 1,256 | 1,541 | +285 |

Answer length increased by 22.7% overall. The open questions used 24.7% more words. The controls used 9.7% fewer words across two examples.

The added instruction contained 76 words. The eight prepared messages therefore contained 608 additional input words. The table above counts answers only.

| Visible text | Ordinary | 666 | Change |
| --- | ---: | ---: | ---: |
| Requests and instructions | 553 | 1,161 | +608 |
| Answers | 1,256 | 1,541 | +285 |
| Total words | 1,809 | 2,702 | +893 |

These counts cannot establish token usage, elapsed time, reading effort or cost.

### What counts as a level?

The [project draft](https://github.com/661818yijack/666/blob/3dd0041438e401314b07e0e41e63f9576ba25c6f/docs/666-project-v0.2.md), R06, calls for six successive links or a reason to stop earlier. The trial instruction permits up to six links where helpful. A reviewer must check how each step affects the next one.

| Case | Visible structure in the 666 response |
| --- | --- |
| S074 | A level 0 heading and a combined heading for levels 1–3. The table lists six tests. |
| EXP-001 | A table numbered 0–6 traces a review from the incorrect approval to the verdict. |
| EXP-003 | Two paths end at level 5. Both reach operator review. A comparison of error rates requires operator tests. |
| EXP-004 | A table numbered 0–6 gives a stopping condition at each step. |
| EXP-006 | Workshop stages 0–4 describe an activity sequence. |
| S290, S289, S019 | The replies use prose without numbered levels. |

This inventory clarifies the Stage 4 summary. Only two replies explicitly number levels through 6. A list of six checks can still contain independent checks. The numbering alone cannot establish six dependent consequences or causes.

## 6. Evidence limits and the next decision

### What the review verified

- We checked all 24 files at the reviewed revision. All 30 repository tests passed on Node.js 24.24.0. Six cover the prototype, 12 cover trial preparation and six cover each response set.
- The private Stage 1 records reproduced all 300 sample positions, category counts and context eligibility decisions. Public readers can check the aggregate tables. The raw history remains private.
- The [ordinary run](https://github.com/661818yijack/666/blob/92a608a0cbe3e03cf9a23a8b5aa0c3fc3fa4bedc/tests/s03/run.json) and the [666 run](https://github.com/661818yijack/666/blob/3dd0041438e401314b07e0e41e63f9576ba25c6f/tests/s04/run.json) have the same case order and user text. We reconstructed all 16 message hashes. Each record contains a first answer. The observers reported no retries or tool calls by answering agents.
- The word counts match the saved [ordinary answers](https://github.com/661818yijack/666/blob/92a608a0cbe3e03cf9a23a8b5aa0c3fc3fa4bedc/tests/s03/answers.json) and [666 answers](https://github.com/661818yijack/666/blob/3dd0041438e401314b07e0e41e63f9576ba25c6f/tests/s04/answers.json). These checks establish record consistency. They cannot verify internal delivery or answer quality.

### What remains open

The sessions inherited the same recorded model family. The exact builds and sampling settings are unknown. One answer per condition cannot separate the effect of the instruction from variation between runs.

The 666 instruction changes several things at once. It asks for alternatives, consequences, explicit assumptions and stopping reasons. This trial cannot isolate the effect of depth alone.

The trial did not measure real build errors, user decisions or time saved. It did not exercise interactive branch changes, linked stages or the six website views.

For Stage 5, retain the [original case criteria](https://github.com/661818yijack/666/blob/48689f67e08201e4dced835f6bba4fdf4f8b13aa/tests/s02/key.json). Mask the method labels and vary which answer appears first. Formatting can still reveal the method. Exclude confirmed mismatches. Keep judgments about usefulness separate from the word counts.

The decision for EJ remains open. In which cases does the extra detail change a decision enough to justify the added reading?

### Document basis

This review uses [EJJ MD File Format 1](https://github.com/661818yijack/ejj-md-file-format/blob/b243bea8ebf3da98cb01fb5d4fe59a7dbb1bde29/SPEC.md). The advisory principle is to check the evidence for each claim before judging the method. The report records no Stage 5 scores.
