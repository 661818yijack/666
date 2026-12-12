---
format_version: 1
id: s666.review.w01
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
# 666 · W01 · Which scenario weights helped?

12 December 2026 · [Plan frozen before scoring](https://github.com/661818yijack/666/blob/b9ab7d13edbcd881769bdde7c01d07bb6657d3e9/docs/research/w01-plan.md) · [Three JSON examples](w01-structures.md) · [Interactive replay](w01-view.html) · [Scores](../../tests/w01/results.json)

## 1. What changed

More historical evidence improved the probability estimates in this replay. A compact record reproduced the baseline probabilities in 81.3% fewer bytes. The evidence for changing which scenarios a reader should see first was weak.

| Flow record | Brier from opening ↓ | Brier per step ↓ | Days covered by top two ↑ | Record bytes ↓ |
| --- | ---: | ---: | ---: | ---: |
| A · Basic | 0.230054 | 0.125490 | 39.92% | 62,393 |
| B · Accuracy | 0.223689 | 0.120774 | 41.57% | 102,415 |
| C · Effectiveness | 0.230054 | 0.125490 | 40.44% | 11,670 |

A gives each link a weight, reason and time window. B also keeps counts from two periods and a probability from the opening of the issue. C shares one time grid and keeps a count per checkpoint, plus the historical mean days outstanding. All three retain the six project scenarios and support a log of changes for each step.

The study compares each record with its declared calculation. The extra fields in B make the estimate auditable. Its use of more history changes the forecast. The choice of which forecasts to display first is separate.

## 2. What the percentages mean

For Node.js issues opened in December 2025, the most recent eligible sample was August. Fourteen of those 30 issues had no recorded closure by day 30. Twelve were still outstanding at day 60.

| Question for the December sample | A and C | B | Observed in December sample |
| --- | ---: | ---: | ---: |
| From opening, how many reach day 30? | 46.7% | 49.0% | 13/30 · 43.3% |
| From opening, how many reach day 60? | 40.0% | 44.0% | 11/30 · 36.7% |
| Given day 30, how many reach day 60? | 85.7% | 89.8% | 11/13 · 84.6% |

A and C give 12/14 for the final step and 12/30 for the whole path. B combines August with March through July before dividing the two probabilities. The [worked example](w01-structures.md) shows the count pairs and how the weights changed from November. A reader needs the parent condition, time interval and denominator to interpret a percentage. A missing denominator gives an unknown step weight. Zero successes among eligible cases gives a measured zero.

To explore the example, download the [offline viewer](w01-view.html), open it in a browser and select nodejs/node, December 2025 and day 60. Change the day to see when the two forecasts diverge.

## 3. How the replay works

We collected 3,780 distinct public issues across 126 monthly project samples from April 2024 through December 2025. The [input manifest](../../tests/w01/inputs.json) covers the protocol and all six data files. Each row contains an issue number, opening timestamp and snapshot closure timestamp.

- [rust-lang/rust](../../tests/w01/data/0.json)
- [microsoft/vscode](../../tests/w01/data/1.json)
- [kubernetes/kubernetes](../../tests/w01/data/2.json)
- [python/cpython](../../tests/w01/data/3.json)
- [golang/go](../../tests/w01/data/4.json)
- [nodejs/node](../../tests/w01/data/5.json)

We took the first 30 issues returned in ascending creation order for each UTC month per repository. GitHub rate-limited the six April 2025 searches. All six succeeded on retry. Every sample had 30 rows. We filled no gaps.

Each test month from January through December 2025 used the latest eligible month four months earlier. Three complete intervening months allowed each historical group to reach day 60. B gave the latest 30 issues half of the initial weight and the preceding 150 issues the other half. A and C used the latest 30 only. The simple control pooled all 180 equally.

For each of the 2,160 test issues we checked days 1, 3, 7, 14, 30 and 60. An empty closure field or a closure later than the specified age counts as outstanding. A closure exactly at that age counts as closed. The alternative at each step is closure in that interval. Outcomes enter only after the forecast and ranking for that month.

## 4. Accuracy and calibration

The [Brier score](https://www.ecmwf.int/sites/default/files/elibrary/2007/15489-verification-probability-forecasts.pdf) averages squared errors against individual binary outcomes. Lower values mean lower error. The opening score used 12,960 checks. The step score used only the 8,739 cases that reached the preceding checkpoint. Each score had full forecast coverage. Compare methods within a column type because the two questions have different populations.

| Day | A/C opening | B opening | Pooled opening | A/C step | B step | Eligible for step |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0.17849 | 0.17574 | 0.17627 | 0.17849 | 0.17574 | 2,160 |
| 3 | 0.21875 | 0.21354 | 0.21313 | 0.10259 | 0.09719 | 1,658 |
| 7 | 0.24019 | 0.23476 | 0.23386 | 0.10738 | 0.10228 | 1,482 |
| 14 | 0.24867 | 0.24110 | 0.23950 | 0.11788 | 0.11515 | 1,314 |
| 30 | 0.24972 | 0.24109 | 0.23930 | 0.11388 | 0.10507 | 1,127 |
| 60 | 0.24451 | 0.23591 | 0.23413 | 0.09884 | 0.09361 | 998 |

B reduced opening error by 0.006365, or 2.77% relative to A. It improved all six checkpoints, each project separately and 10 of 12 months. February and April went the other way. Omitting any one project preserved the overall improvement. B meets the planned consistency rule of a favorable total, at least eight strictly better months and no reversal under any single omission. Step error fell by 0.004715, or 3.76%.

The equal-weight control scored 0.222699 from opening and 0.120043 per step. It beat B by 0.000991 from opening using unrounded scores and won seven months. The sample supports using more history. It gives no reason to prefer the special 50/50 split.

We also compared predictions with observed rates in ten equal probability bands. The count-weighted mean absolute gap fell from 4.67 percentage points for A and C to 2.12 for B. In B’s 70% to under 80% band, 1,950 checks averaged a 74.84% forecast and a 71.95% observed rate. The highest band averaged 91.10% against 85.24% observed over 210 checks. Even the improved estimate can overstate the chance of an outcome.

## 5. Which two scenarios came first?

We defined effectiveness as the share of observed days outstanding covered by the first two projects each month. Each issue contributes at most 60 days. The samples have equal size. A and B rank by the probability from opening at day 60. C ranks by mean days outstanding. All other scenarios stay visible. A random pair has expected coverage of 33.33%.

| Projects shown first | A | B | C | B history ranked by days | Best with hindsight |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 21.03% | 21.38% | 21.03% | 21.38% | 23.34% |
| 2 | 39.92% | 41.57% | 40.44% | 40.85% | 42.66% |
| 3 | 57.79% | 59.28% | 58.12% | 59.33% | 60.22% |

C gained 0.52 percentage points over A, a relative improvement of 1.30%. The pair changed only in July and October. Both improved. The other ten months tied. Omitting Node.js reversed the result, with C at 48.96% and A at 49.20%. B had the highest total among the three designs but improved on A in only four months with eight ties. Neither ranking improvement met the consistency rule.

C used 50,723 fewer bytes than A over 12 compact UTF-8 JSON records per design. It used 88.6% fewer bytes than B. Each monthly record includes the shared metadata once. The shared source data add 225,715 bytes to any design. The comparison excludes the report, code and expanded logs. Different encodings can change these numbers.

## 6. What to keep and how to check it

For the next 666 trial, retain evidence counts and the time window. Show both the probability given the parent and the probability from the start. Keep display priority independent. Equal pooling is the simplest supported starting point for this example. Combining pooled evidence with C’s compact layout remains untested. W01 changes no production behavior and leaves Stage 5 open.

The sample favors issues opened early in each month. Reopened issues can change the snapshot closure field and obscure the original sequence of events. The same issue contributes multiple checkpoints and later can enter history. Treat the results as a retrospective comparison of this one type of scenario. They cannot establish causal explanations, human time saved, or performance on arbitrary branching problems.

Run from the repository root with Node.js 22 or later. Install the verification dependencies with `npm ci --ignore-scripts` first.

```sh
node tests/w01/compare.mjs
node tests/w01/compare.mjs records 2025-12
node tests/w01/compare.mjs log 2025-12
node --test tests/*.test.mjs
node tests/w01/verify.mjs
```

The [Node replay](../../tests/w01/compare.mjs) rebuilds the scores and 1,296 monthly log entries across three designs. The [independent calculation](../../tests/w01/independent.mjs) checks the three designs overall, by project and by day. The [verifier](../../tests/w01/verify.mjs) checks 36 monthly records against the schema and compares 60 monthly selections including the controls. The [viewer tests](../../tests/w01-view.test.mjs) exercise all 432 project, month and checkpoint choices.
