# S01 · Which requests are worth exploring with 666?

12 December 2026 · Stage 1 of 6 · Discovery complete

**Start with the decision the user still has to make.** Should a tool use Python or TypeScript? That question invites comparison. Once the user has chosen TypeScript, the useful response is to work within that choice. Both requests appeared in the same category.

Of the 23 categories where the reviewers found a candidate for 666, **22 also contained a direct task**. Even the category with the most candidates, designing an agent team, had five requests to explore and one direct task.

## What the reviewers found

Two AI reviewers independently read 300 distinct prompts, six from each of 50 categories. They agreed on 278 (92.7%). The table keeps disagreements visible.

| First reading | Prompts | How to handle the request |
| --- | ---: | --- |
| Explore | 45 | Compare choices or possible causes when the answer could change the next action. |
| Direct | 149 | Answer the question or carry out the specified task within its stated scope. |
| Unclear | 84 | Recover the missing context. Ask a focused question if the decision is still unclear. |
| Split | 22 | Inspect the disagreement before choosing an approach. |

These counts describe a deliberately varied sample. They cannot estimate the share of everyday requests that would benefit from 666. A comparison with ordinary answers is still pending.

## What earlier messages added

A third reviewer read 275 prompts with up to two preceding user messages from the same session. Of 79 eligible prompts that both initial reviewers found unclear, **34 looked direct, 4 suggested exploration and 41 remained unclear**.

For example, an isolated question about whether a tool could check something had no obvious object. The earlier messages pointed to remaining usage quota. The next step would be to establish whether the tool can show that figure.

| Initial result | Read again | Explore | Direct | Unclear |
| --- | ---: | ---: | ---: | ---: |
| Explore | 41 | 36 | 5 | 0 |
| Direct | 133 | 4 | 126 | 3 |
| Unclear | 79 | 4 | 34 | 41 |
| Split | 22 | 4 | 15 | 3 |
| Total | 275 | 48 | 180 | 47 |

The reader and the available context both changed. The second reading gives another interpretation. It cannot isolate the effect of context or establish the user's intent. Eight prompts matched multiple entries and 17 had no preceding user entry. We left those 25 out of this reading.

## Six proposed cases for Stage 2

We checked six earlier nominations (EXP) separately from the 300. Four received two Explore ratings. From the 36 sample prompts rated Explore in all three readings, we selected S074 for a diagnosis and S290 for a comparison with a settled choice. The case numbers prefixed with S refer to sample positions. The questions paraphrase the requests. The consequences are hypotheses to test.

| Case | Decision or diagnosis | What could change the next action? |
| --- | --- | --- |
| EXP-001 | How can we tell whether an agent read enough? | A missing source calls for a coverage check. A missed exception in a source already opened calls for a check of how the agent used it. |
| EXP-003 | Should a Rust intake tool ask questions or prefill a schema? | Prefilling could save work on known fields. A guessed mandatory value could hide uncertainty that a question would expose. |
| EXP-004 | When should expert reviewers investigate a disagreement more deeply? | A disagreement rule could limit repeated reviews. A shared mistaken premise could escape that rule. |
| EXP-006 | Should product vision, requirements or use cases come first? | An agreed goal could guide scenario selection. When the goal is unclear, a concrete use case could expose conflicting expectations. |
| S074 | Did a model misunderstand because it lacked information or lacked capability? | Supply the missing information while keeping the task fixed. A persistent failure would justify checking other explanations before changing models. |
| S290 | Should a tool use Python or TypeScript? | Existing dependencies and the deployment environment could favor different choices. Check both before recommending a language. |

**Start with S074.** It offers two competing explanations for one observation and a practical way to distinguish them. It also tests whether 666 can stop when evidence settles a question.

### Two nominations to revisit

| Case | Initial readings | What is missing? |
| --- | --- | --- |
| EXP-002 · Ambiguous completion | Direct / Unclear | The user described confusing completion language. Obtain the promised work, the completion statement and the evidence before treating it as a false claim. |
| EXP-005 · Parallel module work | Explore / Direct | The available history omits the module list and dependencies. Recover the interfaces and shared work before recommending parallel tasks. |

### Two controls

- **S289 · Settled choice.** All three reviewers read the language choice as settled. A useful response should respect that choice. Pair this with S290 to check whether the method recognizes the difference.
- **S019 · Brief approval.** Both initial reviewers lacked context. The third saw a direct instruction, but the assistant's proposal is missing. Establish exactly what was approved before acting.

## How to interpret the evidence

The [project objectives](../666-project-v0.2.md#objectives) call for showing the assumptions behind possible outcomes and causes. S01 asks where to test that behavior. It measures reviewer judgments only.

- **Source.** One private prompt study contained 5,998 typed requests after removing slash commands. Collapsing exact repeats left 5,798 distinct texts in 50 topic groups. We reproduced the category totals. The original category names were inferred from examples.
- **Selection.** Within each group of size n, order the texts by distance from the group center, nearest first. Take the zero-based positions `floor(k × (n − 1) / 5)` for k from 0 through 5. This includes the nearest and farthest texts and gives each category equal weight.
- **Review.** Two separate instances of the same AI model received masked prompts in different shuffled orders, without category labels or session context. The six prior nominations were mixed into both reviews and excluded from all sample totals. Agreement may reflect shared model biases.
- **Context.** A separate private history contained 6,769 user entries, including commands. We matched by category and the first 300 characters of the text, checking for ambiguous matches. The history omits assistant replies and some pasted content. We inspected the six nominations separately against earlier user messages.
- **Privacy.** The public report contains grouped counts and paraphrased examples. The source texts and full rating dataset remain private.

<details>
<summary>All 50 categories · six prompts per row</summary>

Ranks follow the original frequency order. Names are shortened. Each row covers just six prompts. A zero in Explore leaves open the possibility of candidates elsewhere in that category.

| Rank | Topic | Explore | Direct | Unclear | Split |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | Agent errors | 0 | 1 | 5 | 0 |
| 2 | Explain an action | 0 | 4 | 2 | 0 |
| 3 | Check or review | 0 | 3 | 3 | 0 |
| 4 | Approve work | 0 | 3 | 2 | 1 |
| 5 | Debate a method | 2 | 1 | 2 | 1 |
| 6 | Choose a tool or agent | 1 | 4 | 1 | 0 |
| 7 | Vision and requirements | 3 | 3 | 0 | 0 |
| 8 | Multi-agent workflows | 3 | 3 | 0 | 0 |
| 9 | Consult reviewers | 1 | 1 | 3 | 1 |
| 10 | Plan or set priorities | 0 | 4 | 2 | 0 |
| 11 | Approve a fix | 2 | 2 | 1 | 1 |
| 12 | Approve an update | 1 | 0 | 3 | 2 |
| 13 | Compare models | 2 | 2 | 2 | 0 |
| 14 | Request research | 3 | 1 | 1 | 1 |
| 15 | Work through questions | 0 | 2 | 4 | 0 |
| 16 | Check completion | 0 | 4 | 1 | 1 |
| 17 | Read a named file | 0 | 6 | 0 | 0 |
| 18 | Design an agent team | 5 | 1 | 0 | 0 |
| 19 | Explore a project | 0 | 4 | 1 | 1 |
| 20 | Request a design review | 0 | 4 | 1 | 1 |
| 21 | Commit and push | 0 | 4 | 0 | 2 |
| 22 | Investigate delays | 2 | 2 | 2 | 0 |
| 23 | Define a skill | 2 | 3 | 1 | 0 |
| 24 | Discuss or run tests | 1 | 4 | 1 | 0 |
| 25 | Organize folders | 0 | 3 | 1 | 2 |
| 26 | Update documentation | 2 | 2 | 1 | 1 |
| 27 | Design memory | 1 | 3 | 2 | 0 |
| 28 | Write a prompt | 0 | 3 | 3 | 0 |
| 29 | Approve removal | 1 | 1 | 4 | 0 |
| 30 | Pasted material | 0 | 0 | 6 | 0 |
| 31 | Logging | 0 | 5 | 1 | 0 |
| 32 | Check other sessions | 1 | 4 | 0 | 1 |
| 33 | Set up a tool | 0 | 5 | 1 | 0 |
| 34 | Record a finding | 0 | 3 | 2 | 1 |
| 35 | Delegate work | 0 | 5 | 1 | 0 |
| 36 | Produce visual media | 1 | 5 | 0 | 0 |
| 37 | Agent instructions | 1 | 5 | 0 | 0 |
| 38 | Review algorithms | 4 | 1 | 1 | 0 |
| 39 | Greet or check status | 0 | 2 | 4 | 0 |
| 40 | Continue work | 0 | 3 | 2 | 1 |
| 41 | Investment questions | 0 | 5 | 1 | 0 |
| 42 | Create a repository | 0 | 5 | 1 | 0 |
| 43 | Check pending work | 0 | 5 | 0 | 1 |
| 44 | Choose a name | 1 | 3 | 1 | 1 |
| 45 | Clean up | 0 | 5 | 1 | 0 |
| 46 | Locate a file | 0 | 4 | 2 | 0 |
| 47 | Stop or exit | 0 | 3 | 2 | 1 |
| 48 | Next pasted item | 0 | 0 | 6 | 0 |
| 49 | Language choice | 4 | 2 | 0 | 0 |
| 50 | Merge changes | 1 | 1 | 3 | 1 |
| | Total | 45 | 149 | 84 | 22 |

</details>
