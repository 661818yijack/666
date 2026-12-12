---
format_version: 1
id: s666.plan.w01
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
# 666 · W01 · How should a scenario carry a probability?

12 December 2026 · Design before scoring · [Existing 666 requirements](https://github.com/661818yijack/666/blob/6911be790e172a937e8ae50d1b95a36558608933/docs/666-project-v0.2.md)

## 1. One question

What does the reader gain when a scenario carries more evidence about probability, or a compact summary of likely consequences? Compare three flow records on the same observed software issue histories. The output is a set of scenario forecasts for humans and AI. There is no change to the application or to Stage 5.

## 2. Three representations

All three preserve a stable scenario ID, parent, direction, time, basis and evidence source. A weight is a probability between zero and one. Display it as a percentage. An undefined conditional weight stays unknown. At each level there are two exclusive outcomes, recorded closure in the interval or survival past the next checkpoint. Continue only along the survival path. The complement is the closure branch.

| Variant | Evidence and probability | Which scenarios appear first? |
| --- | --- | --- |
| A · Basic | Each link carries its time, reason and conditional frequency in the latest eligible sample. Multiply the weights along the path for the probability from opening. | Highest probability of no recorded closure by day 60 |
| B · Accuracy | Store counts, observation windows, conditional and cumulative probabilities. Give half the starting mass to the latest sample and half to the previous five pooled. | Highest probability of no recorded closure by day 60 |
| C · Effectiveness | Share the time grid and basis. Keep a vector of survivor counts, recover A’s probabilities and store the mean days outstanding capped at 60. | Highest expected number of days outstanding within 60 days |

B divides consecutive blended cumulative probabilities to get the next conditional weight. Averaging conditional probabilities directly would give the wrong mass to parents with different survival rates. C keeps priority separate from probability. All six projects remain visible. Each record links to the previous forecast and identifies which observations changed.

## 3. Source and timing

Use public GitHub issues from Rust, VS Code, Kubernetes, CPython, Go and Node.js. Store only the repository, issue number and snapshot opening and closure times. Query the first 30 returned in ascending creation order in each UTC calendar month from April 2024 through December 2025. Ignore titles, labels and authors. Exclude exploratory checks made on earlier months.

Use 12 monthly test cohorts from January through December 2025. For month M, forecast from M minus four months and the preceding five months. This leaves three complete intervening months for a 60-day outcome to mature. Older test cases can later enter history when eligible. Sample the same number of issues everywhere. Use the smallest available count if one cohort is short and disclose the reduction. No replacement or silent omission.

A record counts as having no closure by a checkpoint if the snapshot closure field is empty or later than that checkpoint. Equality counts as closed. A reopened issue can have a different historical status. This is a retrospective proxy using a single snapshot. It cannot recover the first closure or prove what would have been visible in a historical live feed.

## 4. Compare probabilities

Use days 1, 3, 7, 14, 30 and 60. Compare the mean squared difference between each predicted probability and the binary outcome. This is the [Brier score](https://www.ecmwf.int/sites/default/files/elibrary/2007/15489-verification-probability-forecasts.pdf). Lower is better. The primary score starts at opening. Score local weights separately on issues still eligible at each preceding time. Report missing support, calibration by ten probability bands, project and horizon results.

Compare the basic estimate and the blended estimate with the same observations. Check a simple pooled six-month estimate to see whether any difference requires the special weighting. Keep the comparison about the representation plus its declared estimator. Adding fields alone cannot change an identical forecast.

## 5. Compare usefulness under a reading limit

A reader can inspect two of six project scenarios first each month. Measure the fraction of total days outstanding represented by those two samples, with each issue capped at 60 days and all projects equally sampled. Rank before observing outcomes. Resolve ties by project order after rounding to twelve decimal places. Also compute the best two with hindsight, the equal-chance baseline, and results with one or three slots.

Apply both ranking rules to the same history to isolate the effect of ranking. Compare compact UTF-8 bytes including shared metadata once per monthly set. Account separately for evidence files shared by all methods. These measurements cannot establish user productivity or the effect of an intervention.

## 6. Interpretation and verification

Report each metric independently. Describe an improvement as consistent only if the aggregate improves, at least eight of twelve months improve strictly, and omitting any one project never reverses the direction. These are pilot interpretation rules. No statistical population inference is planned.

Freeze the data selection and [protocol](https://github.com/661818yijack/666/blob/main/tests/w01/protocol.json) before scoring. Validate issue identity, chronological separation, time limits, parent populations, probabilities, weights and unknowns. Independently calculate the forecasts and ranking totals. Preserve the original evidence, monthly changes and all six scenarios in replayable form.
