---
format_version: 1
id: s666.review.s04-7e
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
# 666 · Stage 4.7 E · Do Five Whys and First Principles reduce unnecessary branches?

12 December 2026 · [Frozen plan](https://github.com/661818yijack/666/blob/9b8cf483112fa8960f8b08ad62f34d085ab2f058/docs/research/s04-7e-plan.md) · [Read the 24 forecasts](s04-7e-forecasts.md)

## 1. Finding

The combined prompt removed two branch entries in one report. Both methods predicted the same material outcomes. The other eleven pairs tied. The evidence does not support making the extra review a default.

The one difference arose when an order left a count of 100 and another order entered at the same instant. The direct report drew two short branches and explained that the display stayed at 100. The combined report explained the same cancellation in a stop note. Both gave the reader the same forecast.

The preregistered rule required fewer avoidable branches on at least four of six tasks and in both presentation orders, with no loss of relevant predictions. E improved one task in one order. Eleven pairs already had zero extra branches under direct exploration.

## 2. What we compared

The experiment measured reports produced before a human or an AI decides what to do. We used six new software briefs. Each contained one objective, six independent incidents and the rules governing possible outcomes. Three defined all settings. Three left a setting unresolved. No writer received complete paths or a reference answer.

D received a direct exploration instruction. E first received a Five Whys instruction, bounded by the available evidence, and a First Principles instruction to identify the minimum condition under which an incident would matter. Each writer submitted a public scope note before receiving the common forecast instruction. The writer then traced possible consequences, preserved conditional outcomes and explained why other incidents stopped. Neither group was asked to recommend a solution.

We collected 12 reports per method in fresh GPT-6 sessions. Both methods saw the same facts within each pair. We reversed the order of the rules and incidents, and which method started first, on the second pass. There were six distinct tasks and two presentations of each. These observations share a model family and task definitions.

The frozen [input manifest](https://github.com/661818yijack/666/blob/9b8cf483112fa8960f8b08ad62f34d085ab2f058/tests/s047e/lock.json) identifies the two instructions, briefs, key and comparison code for individual paths. Two readers agreed on the 23 reference paths before collection. Six paths apply only under specific settings. Both readers confirmed the same labels after we clarified that receiving archive bytes does not guarantee readable text.

## 3. All twelve paired results

The paths column counts distinct paths per report before considering alternative settings. Each of the other two columns counts extra expansions in D followed by E.

| Brief | Required paths | Original order D / E | Reversed order D / E | Distinction preserved by both methods |
| --- | ---: | ---: | ---: | --- |
| Q1 · Check-in | 3 | 0 / 0 | 0 / 0 | Exactly on time counts. The rare spool lock still blocks entry. |
| Q2 · Field notes | 4 | 0 / 0 | 0 / 0 | The relay bypasses a link outage only when enabled. |
| Q3 · Publication | 3 | 0 / 0 | 0 / 0 | A three-minute delay fits. A four-minute delay misses the deadline. |
| Q4 · Calendar | 7 | 0 / 0 | 0 / 0 | The affected viewer and the download source both matter. |
| Q5 · Morning count | 3 | 2 / 0 | 0 / 0 | The simultaneous addition and removal cancel. |
| Q6 · Archive | 3 | 0 / 0 | 0 / 0 | Offline permission matters for loss of the remote link. A shared decoder fault affects both sources. |

| Measure across both orders | Direct | Five Whys and First Principles |
| --- | ---: | ---: |
| Valid reports | 12 / 12 | 12 / 12 |
| Reports matching the reference tree exactly | 11 / 12 | 12 / 12 |
| Relevant paths present | 46 / 46 | 46 / 46 |
| Required paths under each applicable setting | 62 / 62 | 62 / 62 |
| Required tree edges present | 144 / 144 | 144 / 144 |
| Extra edges | 2 | 0 |
| Missing rare or conditional outcomes | 0 | 0 |
| Incorrect material outcomes in the prose | 0 | 0 |

Each edge is counted once per shared path prefix. Each unconditional path in a brief with an unknown setting receives credit in both settings. This produces 31 required path and setting combinations per order. The 62 checks per method are repeated measurements on six briefs.

## 4. What the scoring difference means

In Q5 the brief defined the objective as a net change in the displayed count. In the first order, D recorded the addition and removal as two paths ending at intermediate events. These events really occurred. Neither alone was the displayed result. The frozen scorer counts both as extra branches and unmatched terminal IDs. No report falsely predicted that the display rose or fell.

| Q5 · Incident D | Branch record | Predicted count |
| --- | --- | ---: |
| Direct, first order | Addition and removal recorded as separate leaves | 100 |
| Combined, first order | Stop with explanation of cancellation | 100 |
| Direct, second order | Stop with explanation of cancellation | 100 |
| Combined, second order | Stop with explanation of cancellation | 100 |

All 12 E notes included a relevance condition. For example, the publication note identified three minutes of slack. Some notes largely restated the goal. The notes show what the report made explicit. They cannot establish how many why questions the model considered or whether either part of the combined prompt caused the difference.

Two additional AI readers reviewed the 144 incident entries in shuffled order without arm labels or scope notes. Both found all substantive forecasts present and no advice. Both also flagged minor assumptions. Three field-note reports described fetching by ID as the actual method when the brief established its availability. Three calendar reports assigned unspecified pronouns to Lin. The [forecast collection](s04-7e-forecasts.md) preserves those original statements.

## 5. How much work was visible?

| Measure | Direct | Combined |
| --- | ---: | ---: |
| Scope submissions and forecast submissions | 12 + 12 | 12 + 12 |
| Input bytes, including instructions | 35,604 | 38,904 |
| Output bytes, including scope | 12,695 | 12,611 |
| Total UTF-8 bytes | 48,299 | 51,515 |
| Prose words, excluding path codes and incident IDs | 2,043 | 2,034 |
| Sum of elapsed times to scope note | 42.141 s | 52.739 s |
| Sum of elapsed times to completed report | 136.887 s | 141.763 s |

E used 3,300 more input bytes and 84 fewer output bytes. Its combined input and output size was 6.7% larger. Whole-trial elapsed time was 237.924 seconds. Independent sessions overlapped. Recorded times include scheduling and local submission overhead. The byte counts exclude the common command wrapper. Token counts and provider charges were unavailable.

The reports reveal the branches presented to a reader. They cannot measure the number of ideas considered internally. This trial found no demonstrated overall saving.

## 6. Reproduction and limits

The controller registered 24 packets, each with one scope note and one forecast. A coordinator initially supplied a closed handle for Q22E and corrected it before that session received its brief. The recorder prevents repeated openings. Both affected packets have exactly one opening and two submissions. No forecast was rerun, discarded or edited. Access was controlled by session instructions on a shared host.

The [raw records](https://github.com/661818yijack/666/blob/main/tests/s047e/trials.jsonl), [machine-readable scores](https://github.com/661818yijack/666/blob/main/tests/s047e/results.json) and [comparison code](https://github.com/661818yijack/666/blob/main/tests/s047e/compare.mjs) allow offline review. Run these commands from the repository root with Node.js 22 or later.

```sh
node tests/s047e/compare.mjs
node tests/s047e/forecasts.mjs
node --test tests/*.test.mjs
```

The common forecast instruction already required selective exploration, explicit conditions and reasons to stop. The experiment tested what E added to that baseline. Given the supplied incidents and fixed rules, there was little room for improvement. No conclusion follows about discovering unlisted possibilities, open-ended research, the separate effects of the two techniques or the quality of subsequent solutions.

The earlier repair experiments, website and later stages remain unchanged.
