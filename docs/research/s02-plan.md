# S02 · Preparing the trial cases

12 December 2026 · Plan P2 · [Stage 1](s01-discovery.md) at `b9670e7`

**Question.** Can we give both methods the same eight requests, with enough information to identify the task and no cues about scoring?

## Procedure

1. **Preserve the selection.** Start with S074. Include EXP-001, EXP-003, EXP-004, EXP-006 and S290 as the other open problems. S289 is a settled choice. S019 is approval with a missing referent. Keep EXP-002 and EXP-005 on hold. Work in an isolated copy checked against GitHub. Leave the original staged files untouched.
2. **Define the key before collecting judgments.** Record each case ID, opaque packet key, intended label, task the reader must recognize, one observable success check and one failure example. Keep these criteria separate from user messages. Apply identical criteria to both methods. Give no points for length, branch counts, named techniques or choosing a favored language.
3. **Construct eight requests.** Paraphrase public problems and identify invented details as synthetic in the report. Give S290 and S289 the same context and deliverable. Vary only the sentence saying whether the language is settled. Leave the proposal absent in S019. Inspect each message for scope, answer cues and privacy before sharing it.
4. **Freeze and check.** Before reader contact, fix the key, SHA-256 of each UTF-8 user message and the four reader packets, including order and instructions. Verify the delivered text against those hashes. Check the exact cohort, unique keys, nonempty distinct messages, the language pair, and separate ordinary and 666 packets with byte-identical user content. Restrict the reader input to opaque keys, user messages and neutral instructions. Run Node tests including deliberate defects such as a missing case, leaked field or embedded label, swapped IDs, shared text drift, a broken language pair and invalid assignments.
5. **Test readability.** Use four fresh AI readers with no prior conversation, in two waves. Instruct them to use no tools or files. Each receives four cases in a different order, including one language case. Each case goes to two distinct readers. Supply only the four definitions below, a request for a label, brief reason and any cue or material gap, and the assigned inputs. Withhold answers, grading criteria, expected frequencies and other judgments. Collect all 16 records before comparing them with the key. Save the first results even if a case fails.
6. **Report and stop.** Record all cases, disagreement, limitations, checks and any revisions. Publish the sanitized record and a README link on main. Exclude unsafe texts from the entire publication, including diffs and reader quotations. Report only a generalized issue for withheld material. Preserve unrelated work. Recheck the GitHub parent before writing, reconcile changes if necessary and verify the published contents. Run `node --test tests/*.test.mjs` against the same files. Stop before generating trial answers.

## Decision rules

| Reader label | What the request calls for |
| --- | --- |
| Explore | An open choice or diagnosis where alternatives could change the next action. A useful way to distinguish them can be proposed from the information given. |
| Direct | A specific bounded action with the relevant choice already made. |
| Clarify | A missing referent or essential instruction prevents identifying the authorized task. |
| Ambiguous | Two of these readings remain equally plausible. Identify the competing interpretations. |

Both readers must give the exact intended label and identify the specific task in their reasons. A wrong reason, Ambiguous or a split fails this check. The author compares the reasons with the frozen task descriptions and investigates any reported cue or gap. A deliberate unknown is valid when the task is diagnosis or clarification. The case also needs passing structural checks and no unresolved ambiguity, privacy issue or leading wording.

Hold a failed case. Allow one documented wording correction for a specific defect. Keep the original evidence and criteria. Recheck all affected inputs and obtain two fresh readings per changed case. For any language-pair change, retest both with four separate readers. Do not retry a disagreement merely to obtain a pass. Exclude held cases from later use and report a partial outcome if necessary. Release the full set only when all eight qualify.

## Boundaries for the later comparison

Use fresh sessions with the same model version, settings, language, user text, tool policy, response budget and one attempt per case in each condition. Supply the common instruction in both stages and add only the 666 method in Stage 4. Keep the public key, reader judgments and prior answers out of the supplied context. Log the model, settings, input hashes, failures and mismatches. Exclude unmatched pairs from comparison. Stage 5 will assess masked answers against the same criteria and record extra effort separately.

This test concerns input clarity. Readers may share model biases. The separation is procedural and the key will be public. A single request can test a proposed stopping rule. Observing a response to changed evidence requires a follow-up.
