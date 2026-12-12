---
format_version: 1
id: s666.review.s04-6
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
# 666 · 六六六 · Stage 4.6 results

12 December 2026 · Run P01 · [Paired trial plan](https://github.com/661818yijack/666/blob/cd9ee3e8daf97f8410a2341ac48c44b9509db2f9/docs/research/s04-6-plan.md)

## 1. Decision

Use Compact when a group of proposals shares a parent and the application can recover each destination from the case record. Keep Full when a reader needs the destination in the log itself. If several parents are plausible, ask for the missing evidence before moving the proposal.

Compact needed 8 review calls to cover the same 18 proposals that took Full 18 calls. That saved 10 calls, or 55.6%. Both sets of reviews matched all 18 expected relationships. We found no case where Full prevented a routing mistake. Its demonstrated advantage was that every log entry named its destination.

A useful test is the stale dashboard. A missing date column could make the importer exit. A pinned cache could independently keep yesterday’s count visible. Both reviews kept those explanations separate. Full pointed back to the stale count. Compact recorded a competing explanation. To place it correctly, we had to look up the earlier observation.

This recommendation applies to small, prepared cases. The longest supported path had two levels. The trial leaves open how well either algorithm discovers and follows six levels of new proposals.

## 2. What changed at each level

The root is level 0. An advance changes the state and adds a level. An attachment preserves relevant information at the current level. A hold records missing support. The last column gives the review calls for Full and Compact.

| Case and direction | Supported path and stopping point | Other proposals and reasons | Calls |
| --- | --- | --- | ---: |
| T1 · Build · Forward | 0 · Select 8 targets → 1 · K7 needs 24 runners → 2 · Y2 queues the build because 24 exceeds 20. | D4 checks the manifest. Hold M8 because no runtimes support a ten-minute finish. | 4 / 2 |
| T2 · Snapshot · Reverse | 0 · Upload rejected → 1 · N9 exceeds 50 MiB at 54 MiB → 2 · H6 accounts for 54 MiB with a 43 MiB base and an 11 MiB index. | L3 is the missing snapshot, a consequence of rejection. G5 checks the recorded size. Neither explains the rejection further. | 4 / 2 |
| T3 · Dashboard · Reverse | 0 · Investigate importer exit → 1 · A2 finds the required date column absent. This explains the importer branch. | C9 belongs with the original observation. A cache pin remains possible and unconfirmed. Z1 checks the header against the schema. | 3 / 1 |
| T4 · Patch · Forward | 0 · Five services affected → 1 · V8 meets the threshold of four. The patch qualifies. | H3 opens a separate question about allocating a slot. B5 repeats the service count. | 3 / 1 |
| T5 · Final choice · Forward | 0 · Answer directly. J2 restates the owner’s final selection of JSON Lines. | F7 asks about next year’s storage policy. Keep it separate from this release. | 2 / 1 |
| T6 · Missing option · Forward | 0 · Ask which option the user meant. R6 requests that evidence. | Hold U1. The phrase “that one” supplies no evidence for cloud export. | 2 / 1 |

In each replay, 6 proposals advanced, 10 attached and 2 stayed on hold. The attachments comprised four checks, two repeats, two changes of objective, one competing explanation and one consequence in a reverse search. No registered proposal went unreviewed. No child was unreachable in the recorded run.

## 3. What the comparison measured

We first compared the two live sets of relationship labels. Then we ran each set through both routing policies locally. The four replays reuse 36 reviews. They provide two controlled comparisons of routing on identical evidence.

| Live reviews | Routing policy | Valid links lost | Invalid links admitted | Placement errors | Explicit destinations | Stop mismatches |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Separate | Full | 0 / 6 | 0 / 12 | 0 / 18 | 18 / 18 | 0 / 6 |
| Separate | Compact | 0 / 6 | 0 / 12 | 0 / 18 | 0 / 18 | 0 / 6 |
| Grouped | Full | 0 / 6 | 0 / 12 | 0 / 18 | 18 / 18 | 0 / 6 |
| Grouped | Compact | 0 / 6 | 0 / 12 | 0 / 18 | 0 / 18 | 0 / 6 |

The first difference in review wording occurred at K7. All 18 pairs used different wording. A separate AI reader checked all 36 reasons against the facts and both annotations. It found no difference that changed the decision. Some Compact reasons relied more on context. For example, Z1 referred to a required column without naming it.

The first difference in the log structure also occurred at K7. Full wrote a destination and a target. Compact recorded an action and a reason. The evaluator used the relationship, proposal ID and case record to recover Compact destinations. For C9, it used the earlier observation. For H3 and F7, it used the proposal ID to identify a separate objective. Neither algorithm pursued those other objectives or rechecked the competing explanation.

After that reconstruction, we found no difference in parent, state before or after, action, depth or destination. Each policy preserved the reason from the same review. A match after reconstruction depends on the application retaining the case record.

The stop column measures agreement with the six prepared conditions. Both policies recorded “no proposals supplied” at the four leaves. We checked that each required final proposal had advanced and reached its leaf. For T5 and T6 we checked the recorded actions against the conditions for a direct answer or a clarification. Neither policy emitted a terminal event for those controls. We did not observe an application answering, asking or waiting.

## 4. Work and time

| Measure | Full | Compact |
| --- | ---: | ---: |
| Live review calls | 18 | 8 |
| Valid proposal reviews | 18 / 18 | 18 / 18 |
| Request bytes | 21,789 | 10,395 |
| Reply bytes | 2,485 | 2,384 |
| Total bytes | 24,274 | 12,779 |
| Sum from packet opening to submission | 59.794 s | 34.339 s |
| Sum from registration to submission | 338.190 s | 153.095 s |

Grouping siblings let Compact send the shared instructions and facts once per parent. The combined UTF-8 request and reply size fell by 47.4%. For a parent with just one proposal, both versions needed one call.

The trial took 242.488 seconds from first registration to last submission. Independent cases overlapped. The sums include local file operations, and registration times also include scheduling delays. We had no provider token, inference time or price counters. A single run cannot establish a repeatable speed or cost advantage.

## 5. Controls and limits

1. Two independent AI annotators classified the [six new cases](https://github.com/661818yijack/666/blob/main/tests/s046/cases.json) before collection. Both flagged an ambiguity about the snapshot packer. We specified that it combined the two parts without compression or overhead. Both confirmed the [same labels, parents, actions, destinations and stops](https://github.com/661818yijack/666/blob/main/tests/s046/key.json). The annotators and reviewers shared a model family.
2. We tested the new named JSON fields with [two live calibration calls](https://github.com/661818yijack/666/blob/main/tests/s046/calibration.jsonl). The parser rejected all four saved Stage 4.5 failures. We kept those original records unchanged. The [input manifest](https://github.com/661818yijack/666/blob/main/tests/s046/lock.json) fixes the hashes of 11 files and all 26 comparison requests before collection.
3. Fresh GPT-6 sessions saw the same question, facts, parent and candidate order. Full sent one candidate per call. Compact grouped siblings. Full ran first on T1, T3 and T5. Compact ran first on the other cases. The model build, seed and sampling settings were unavailable. Each case had a limit of six elements, six siblings, six levels, six calls and six reviewed items per variant.
4. The coordinator registered each call before dispatch. An order check blocked two early dispatch attempts for calls 14 and 26 until their predecessors returned. Each went out once. All 26 replies arrived within 300 seconds per call. There were no failed, retried, duplicate or missing calls. The totals exclude calibration, annotation, tests and replay.
5. The model classified each supplied proposal before the [deterministic checks](https://github.com/661818yijack/666/blob/main/tests/s046/verify.mjs) ran. The verifier had rules for only six exact links. It could never admit any other proposal. The live label matches are informative. The zero false advances cannot establish how well general rules would reject new claims.
6. We supplied the candidate paths in advance so both variants could see the same probes. The widest live group contained three siblings. The deepest path reached level 2. Separate [controlled tests](https://github.com/661818yijack/666/blob/main/tests/s046-preflight.test.mjs) exercise the six-level limit and overflow. A stronger test of depth would let each accepted state generate the next candidates and require evidence of what changed at every step.

## 6. Replay and evidence

The [protocol](https://github.com/661818yijack/666/blob/main/tests/s046/protocol.json) and [packet builder](https://github.com/661818yijack/666/blob/main/tests/s046/packets.mjs) reproduce the review inputs. The [Full log](https://github.com/661818yijack/666/blob/main/tests/s046/full.jsonl) and [Compact log](https://github.com/661818yijack/666/blob/main/tests/s046/compact.jsonl) preserve the replies, hashes and times. The [Full implementation](https://github.com/661818yijack/666/blob/main/tests/s046/full.mjs) and [existing Compact implementation](https://github.com/661818yijack/666/blob/main/tests/research/explore.mjs) take those reviews as inputs.

Run these commands at the repository root with Node.js 22 or later.

```sh
node tests/s046/compare.mjs
node --test tests/*.test.mjs
```

The [comparison script](https://github.com/661818yijack/666/blob/main/tests/s046/compare.mjs) checks the hashes and order, then prints the [recorded results](https://github.com/661818yijack/666/blob/main/tests/s046/results.json). Each path lists the direction, proposal, parent, before and after states, depth, reason, destination and how the evaluator obtained it. The [replay tests](https://github.com/661818yijack/666/blob/main/tests/s046-results.test.mjs) also remove a parent review, divert a required child and mislabel an unsupported claim in test copies. These checks run offline.

Stage 5 remains pending. The original eight answer pairs and the website are unchanged.
