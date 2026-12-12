# 666 · Skill 01 — Test record

**Scope:** Fundamental intent only (WHAT, WHY, UNCERTAINTY). Source prototype: 6e3257b8d6e4d3787a4705e6a20cc05945d642c4. No scenario generation, probability assignment, pruning, actions, engine changes or edits to the ten requirements. A separate Step 01 EJJ-MD file was not supplied or present in the reviewed source tree.

## Inputs and recorded first outputs

- Eight original inputs from tests/s02/requests.json: D5, G4, F3, H9, J7, L8, Q6, V2. Their text is not duplicated or changed.
- Six independently constructed synthetic prompts: N1 migration completion, N2 unspecified tone rewrite, N3 slow checkout, N4 Chinese notice, N5 backup-vs-replication with missing recovery target, N6 tested parser with a fixed language choice.
- cases.json identifies all 14 inputs. responses.json contains one author-generated application of Skill 01 to each. Responses were written and assessed in the same conversation as the skill and are **not independent or blinded model trials**. They do not prove automatic plugin activation.

## Checks and actual findings

Run from the repository root: node --test tests/skill01.test.mjs (Node.js 22+).

| Check | Result | What it establishes |
| --- | --- | --- |
| Input references / unique IDs | Pass | All 8 S02 cases referenced, 6 synthetic prompts, no duplicate IDs or copies of S02 text. |
| Output coverage | Pass | 14 / 14 cases have a response. |
| JSON contract | Pass | 14 / 14 responses use only WHAT, WHY, UNCERTAINTY with the correct types and bounds. |
| Limited content anchors | Pass | Known critical distinctions are preserved in the saved examples. This is not semantic accuracy scoring. |
| Negative fixtures | Pass | Four malformed outputs fail structural checks; four targeted but well-formed semantic mistakes pass shape checking and fail their case anchors. |
| Total automated subtests | **18 / 18 pass** | Verified by local Node.js 22.16.0 execution. |

Author review of the **14 saved responses** found 14 without an obvious violation of the four intent criteria below. This is *one unblinded judgment*, not 14 independent judgments. It should not be described as measured model reliability.

## Semantic review criteria and informative examples

Review each saved response separately for: (a) a faithful fundamental requested result, (b) WHY grounded in supplied evidence or null, (c) material unknowns without invented causes, and (d) no action list or proposed solution.

| Case | Observation |
| --- | --- |
| D5 | WHAT selects which disagreement warrants a weekly investigation; WHY preserves the half-day and weekly capacity constraints. No escalation policy proposed. |
| G4 | WHAT preserves the *diagnostic distinction* between missing rule access and rule application. Actual model input is marked unknown. No premature model replacement. |
| F3 / H9 | F3 keeps TypeScript settled. H9 leaves Python vs TypeScript open. |
| Q6 | Unidentified approval target becomes WHAT: null, not invented authorization. |
| N2 / N4 | Reasons not provided by the user remain WHY: null, while missing source text is named. |
| N5 / N6 | An unresolved recovery target stays unresolved; the settled language constraint is preserved. |

**Focused safeguards:** The skill explicitly guards against approving a missing referent (Q6), reopening a settled choice (F3), fabricating a motive (N2), and treating one failed total as proof a model must be replaced (G4). The negative fixtures demonstrate that valid JSON alone does not enforce these. The reviewer must inspect semantic correctness; the anchors detect only these specific examples.

## Limitations and decision

No external evaluator, independent model sessions, blind ordering, repeated sampling, automatic invocation check or full repository regression was run. The isolated tests cannot detect a plausible but unsupported WHY, misleading paraphrase or a solution embedded inside a grammatical sentence. No claim is made about what a model internally reasoned or read.

**Decision: ready for further controlled testing, not established as reliable across prompts.** The contract, saved examples and structural guards are usable as a baseline. An independent, blinded review of fresh model outputs—including omitted context, follow-up turns and ambiguous motivations—is needed before calling Skill 01 reliable or integrating it into later 666 stages.

## JavaScript migration and output validation · 12 December 2026

Source fb4622ec6b9b40ab1ce24756e1ee8aee59697cdc. The historical record above is unchanged. Node 24.24.0 passed 56 focused Skill 01 and packaging tests and 251 total tests. No cases were skipped. All 14 saved answers passed the new raw validator and independent schema check. The four original malformed examples were rejected. Four well-formed mistakes still passed structure and failed their case checks. A new H9 counterexample mentions both languages but incorrectly treats the choice as settled. Structural success gives no semantic accuracy estimate.

The CLI reports the first structural error separately and exits 1. Duplicate keys and the string "null" in WHAT or WHY are rejected. A supplementary Unicode character counts twice in the JavaScript length check. Schema-only length validation would accept some over-limit answers. The extracted six-file ZIP passed byte comparison and both CLI checks. No installed plugin execution or deployment was tested.

The migration retained the recorded prompts, responses, both one-branch schemas and both replay archives. Replaying and regenerating from original responses matched both archives exactly. The independent Stage 4.7 scorer matched the original output and checked 50 revisions. The new lock pins this scorer and the replay verifies the reconstructed original manifest hash. W01 matched all 910 numeric fields of the original independent output on the saved cohorts. Only the retired experiment and superseded executable files were removed.
