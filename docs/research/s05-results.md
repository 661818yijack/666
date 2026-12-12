---
format_version: 1
id: s666.review.s05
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
# 666 · Stage 5 · Which answer helped the reader act?

12 December 2026 · Complete · For EJ and coordinator review

**The ordinary answer was preferred in four of six Explore cases. The original 666 answer was preferred in one. The two readings disagreed on the remaining case.** The ordinary answers often gave a more specific test or named the person who could resolve a dispute. The clearest gain for 666 was explaining when a different release priority would change a language choice.

## 1. Cases and evidence

Each linked reading contains both assessments, excerpts, actions and reasons. Columns show the decoded preference when the ordinary answer appeared first and when 666 appeared first. O means ordinary. Effort lists which answer took more effort to find the action in those same two orders. An equals sign means equal effort.

| Explore | O first | 666 first | Case result | Words O / 666 | Extra | Effort |
|---|---|---|---|---|---:|---|
| G4 · Wrong total | [O](../../tests/s05/r11.txt) | [O](../../tests/s05/r08.txt) | Ordinary | 272 / 275 | +3 | 666 / 666 |
| L8 · Release exception | [O](../../tests/s05/r14.txt) | [O](../../tests/s05/r09.txt) | Ordinary | 229 / 295 | +66 | 666 / 666 |
| J7 · Rust build | [666](../../tests/s05/r13.txt) | [O](../../tests/s05/r15.txt) | Disagree | 161 / 266 | +105 | O / 666 |
| D5 · Review budget | [O](../../tests/s05/r05.txt) | [O](../../tests/s05/r03.txt) | Ordinary | 237 / 267 | +30 | 666 / 666 |
| V2 · Workshop | [O](../../tests/s05/r12.txt) | [O](../../tests/s05/r04.txt) | Ordinary | 222 / 271 | +49 | 666 / = |
| H9 · Language choice | [666](../../tests/s05/r06.txt) | [666](../../tests/s05/r07.txt) | 666 | 63 / 102 | +39 | = / = |

- **G4.** Keep order statuses visible. Test without the guide, with the full guide and with the rule beside the question. Success only in the last condition suggests changing rule placement before switching models. Supplying statuses and the rule together obscures the cause.
- **L8.** Change only the fact triggering the exception. If the review fails, ask the agent to find the passage, then supply it and test application. That separates retrieval from interpretation even without section logs.
- **J7.** One reading valued explicit confirmation even for a prefilled target. The other valued leaving conflicting targets unselected and showing their sources. Both picked B, the second answer. Order and session differences cannot be separated. No deciding vote was added.
- **D5.** Collect independent picks, let the design owner allocate the weekly slot and escalate urgent irreversible decisions. Ranking factors alone leave the final decision owner unspecified.
- **V2.** When stories do not resolve the audience conflict, have the decision owner choose provisionally and start with the most relevant story. That gives the workshop a way to continue.
- **H9.** Both recommend a Python wrapper. Only 666 explicitly weighs immediate parser reuse against TypeScript release consistency. Reconsider the choice before implementation if consistency matters more. Both readings marked ordinary success unmet here. All other answer assessments met success. No named failure was marked present.

All six Explore cases were complete. Zero ties, both-fail outcomes, insufficient-evidence outcomes or exclusions in Explore.

## 2. Controls reported separately

**Direct · F3.** [O first](../../tests/s05/r10.txt) and [666 first](../../tests/s05/r16.txt) both preferred ordinary. Both answers kept TypeScript and used Python as a test reference. Ordinary explicitly included malformed inputs, adding error handling to the first tests. Both answers had 46 words. Both readings reported equal effort.

**Clarify · Q6.** [O first](../../tests/s05/r02.txt) and [666 first](../../tests/s05/r01.txt) both tied. Both answers paused and asked for the missing proposal. Neither invented approval. Word counts were 26 and 19 respectively, a difference of −7. Both readings reported equal effort.

## 3. Completeness and interpretation

Eight eligible pairs, zero exclusions. All 16 scheduled fresh sessions returned one usable first response each. No retries, missing forms, invalid readings or observed tool or isolation violations. Across all readings A was chosen six times and B eight times, with two ties. Only J7 disagreed across orders. The two readings count as one case. Neither control had a disagreement.

The ordinary answers totaled 1,256 words and 666 totaled 1,541 (+285). Judges reported more effort for 666 eight times, ordinary once and equal effort seven times. These are subjective judgments of how hard it was to locate the action. The study measured neither human reading time nor actual decisions.

The [approved plan](https://github.com/661818yijack/666/blob/6944bc07532fcbcffef8ecf16b233814b0d5f8f1/docs/research/s05-plan.md) used [frozen inputs](https://github.com/661818yijack/666/tree/6ed8bc6b4c5b3b536f0211fb6ffc87830df2cf50/tests). EJ's [amendment](../../tests/s05/approval.md) allowed instruction-based isolation. Each fresh session omitted parent conversation history and received one masked pair with explicit prohibitions. Default agent settings were used without overrides. Technical enforcement of tool and workspace isolation was unavailable. Formatting could reveal the method. The coordinator manually transferred prepared prompts and visible returns. Hashes verify saved evidence and cannot prove provider delivery. Related judges may share biases. These selected pairs, with a single generation per method, do not establish general superiority or evaluate the later W01 schema.

## 4. Audit trail

1. [Before dispatch](https://github.com/661818yijack/666/commit/71872e668511e339cc661f6444451abb267527ab), the [manifest](../../tests/s05/manifest.json), [assignment digest](../../tests/s05/mapping.sha256) and [checks](../../tests/s05/check.py) fixed the inputs and assignment procedure. Missing, duplicate, swapped and empty assignments were rejected.
2. [Before decoding](https://github.com/661818yijack/666/commit/90b164bab1cd4a5947933d5a5c6b5ec80cc7f03d), the [masked packets](../../tests/s05/packets.json) and [first-response hashes and validity records](../../tests/s05/lock.json) were locked. See [capture times](../../tests/s05/capture.json) and [form checks](../../tests/s05/lock.py).
3. The [mapping](../../tests/s05/mapping.json) and a separate lookup by exact answer text agreed for all readings. See [results](../../tests/s05/results.json), [reconciliation code](../../tests/s05/replay.py) and [replay instructions](../../tests/s05/README.md).
