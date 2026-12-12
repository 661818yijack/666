# S02 · Are the eight requests ready to test?

12 December 2026 · Stage 2 of 6 · [Reviewed plan](s02-plan.md) · [Stage 1](s01-discovery.md)

**All eight cases qualified on the first reading.** Four AI readers made 16 classifications. Both readers for each case identified the intended task and gave the expected label. No wording changes or repeat readings were needed.

## One sentence changed the task

Two requests described the same CSV checker, tested Python parser and TypeScript release pipeline. Both asked for a language, a first implementation step and a reason. We changed one sentence.

| Decision status in the request | Readers | Result |
| --- | --- | --- |
| The choice between Python and TypeScript is open. | 1 and 3 | Both saw a decision to explore. |
| We have chosen TypeScript for this release. | 2 and 4 | Both saw a task to carry out. |

No reader saw both versions. The distinction was explicit. A harder test would leave the decision status implicit in an earlier turn.

## Results by case

The six open tasks received 12 Explore labels. The two controls received two Direct and two Clarify labels. No reader selected Ambiguous. The last column summarizes the reasons checked against the [criteria](../../tests/s02/key.json).

| Case | Readers | Both chose | What they recognized |
| --- | --- | --- | --- |
| S074 | 1, 3 | Explore | Missing guidance and difficulty applying a rule could explain the same wrong total. |
| EXP-001 | 2, 3 | Explore | A file log shows access. A missed exception also calls for checking how the agent used the guide. |
| EXP-003 | 1, 4 | Explore | The input design affects how operators handle existing values and wrong build targets. |
| EXP-004 | 2, 4 | Explore | A weekly limit requires a rule for deciding which disagreement warrants investigation. |
| EXP-006 | 2, 3 | Explore | Disagreement about the audience affects the order of the workshop activities. |
| S290 | 1, 3 | Explore | The CSV checker still needs a language decision and a first step. |
| S289 | 2, 4 | Direct | The language is settled. The first step must fit that choice. |
| S019 | 1, 4 | Clarify | A short approval leaves the proposed action unidentified. |

The missing model input in S074 limits what a diagnosis can establish. In S019, the missing proposal prevents identifying the task itself. Both omissions are intentional. EXP-002 and EXP-005 remain outside the trial for the reasons recorded in Stage 1.

## Plan review before execution

Two separate reviewers examined the first plan. They flagged that a correct label could hide a wrong reason and that identical copies could drift together. The revised [P2 plan](s02-plan.md) requires matching reasons, independent checksums and explicit rules for withholding unsafe content. Both reviewers rechecked the revisions before data collection.

| EJJ review of P2 | Grade | Basis for the decision |
| --- | --- | --- |
| 守時 · Timing | A | The plan checks the Stage 1 selection and freezes evaluation rules before anyone reads a case. |
| 節事 · Effort | A | Four readers cover the eight inputs twice using existing tools. Revisions require a specific defect. |
| 持盈 · Preservation | A | Work stays separate from staged changes. Hashes protect the original inputs. The first observations survive any revision. |

These grades assess the plan. The execution evidence follows.

## What ran

- **Inputs.** The [requests](../../tests/s02/requests.json) adapt the public questions from Stage 1. We invented the operational details, including the order total, review budget and CSV checker. The original conversations may have had different constraints. No private prompts or session identifiers are included.
- **Separation.** Four new reader sessions received only a classification instruction, four opaque keys and their messages. Each was instructed to avoid tools and prior context. We fixed the [assignments](../../tests/s02/protocol.json), [checksums](../../tests/s02/lock.json) and grading key before dispatch. The hashes identify the prepared text. They cannot verify the platform's internal handling.
- **Review.** We recorded the [16 first readings](../../tests/s02/readings.json) before scoring. The author and a separate reviewer checked the reasons and found no material ambiguity or scoring cue. Some reasons suggest possible approaches. Keep the readings and grading key out of all answer sessions.
- **Verification.** Node.js 24.24.0 passed 12 Stage 2 checks and all six existing prototype tests. Eight checks deliberately introduced a defect into a disposable copy. They caught a missing case, an extra field, an embedded label, swapped IDs, shared text drift, a changed language pair, a reader seeing both versions and unequal coverage.

## Reproduce the checks

From the repository root, run the following commands. The second prints the first classification packet. The third prints the ordinary input for S074. Neither sends a request to a model.

```sh
node --test tests/*.test.mjs
node tests/s02/packets.mjs reader 1
node tests/s02/packets.mjs ordinary G4
```

The [packet builder](../../tests/s02/packets.mjs) accepts `ordinary` or `666` with an opaque case key. The [tests](../../tests/s02.test.mjs) verify all eight pairs. Each pair has identical user text. Only the 666 instruction is added in the second condition.

## Handoff to Stage 3

Start with S074 in a fresh session and collect one ordinary response per case. The trial design uses an English response of at most 300 words, no tools and no follow-up turn in either condition. We chose this limit to keep reading effort comparable. It could restrict longer analyses.

The readers shared a model family and saw deliberately clear scenarios. This small check establishes readiness for a comparison. It cannot tell us whether 666 improves answers, saves time or works on the original conversations. No ordinary or 666 trial responses were collected in Stage 2.
