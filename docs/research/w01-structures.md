---
format_version: 1
id: s666.research.w01-structures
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
# 666 · W01 · Three ways to record one forecast

12 December 2026 · [Results](w01-results.md) · [JSON Schema](https://github.com/661818yijack/666/blob/main/tests/w01/flow.schema.json) · [Full December records](https://github.com/661818yijack/666/blob/main/tests/w01/december.json)

## 1. Read a link

A scenario asks whether an issue will still lack a recorded closure by a specified day after opening. The parent is the condition already reached. Weight is the fraction expected to continue to the next checkpoint given that parent. It ranges from 0 to 1. The UI shows percentages. A null value means the evidence contains no eligible parent. It must remain distinguishable from a measured zero.

The study has six project scenarios. Each starts at issue opening and can continue for six levels, at days 1, 3, 7, 14, 30 and 60. At each step the other possible outcome is a recorded closure during the interval. The two conditional probabilities sum to one here because the outcomes are exclusive and exhaustive. Independent project scenarios do not share that constraint.

A monthly record names the source, direction, forecast month, evidence window, preceding forecast and ranking rule. The extracts below show Node.js in the December 2025 replay. The last interval starts after day 30 and ends at day 60. Earlier cells and shared headers appear in the complete JSON.

## 2. A · Basic link

```json
{
  "id": "nodejs/node/6",
  "parent": "nodejs/node/5",
  "level": 6,
  "when": [
    30,
    60
  ],
  "weight": 0.8571428571428571,
  "why": "12 of 14 eligible issues"
}
```

Each link explicitly stores where it belongs, the time interval, weight and reason. The latest eligible group was August 2025. Fourteen of the 30 sampled issues reached day 30. Twelve reached day 60. The conditional probability is 12/14 or 85.7%. The probability from opening is 12/30 or 40.0%. Multiplying all six conditional probabilities recovers the latter value.

## 3. B · Evidence for accuracy

```json
{
  "id": "nodejs/node/6",
  "parent": "nodejs/node/5",
  "level": 6,
  "when": [
    30,
    60
  ],
  "weight": 0.8979591836734694,
  "fromOpening": 0.44,
  "latest": [
    12,
    14
  ],
  "older": [
    72,
    77
  ],
  "why": "Blend cumulative frequencies before conditioning"
}
```

Each count pair is the number still outstanding at the end of the interval followed by the eligible population at the start. The latest group had 30 openings and the five older groups had 150. B gives each group half the initial probability mass.

At day 30, the mean of 14/30 and 77/150 is 49%. At day 60, the mean of 12/30 and 72/150 is 44%. Conditional weight is 44/49 or 89.8%. Computing this ratio after the blend respects the changed populations. The evidence describes a historical frequency. It does not establish why an individual issue stayed unresolved.

## 4. C · Compact record for comparison

```json
{
  "id": "nodejs/node",
  "opened": 30,
  "remaining": [
    24,
    22,
    21,
    18,
    14,
    12
  ],
  "meanDays": 30.21436728395062
}
```

C stores the counts for all six levels once. The shared header supplies the day labels, evidence month and interpretation. The initial denominator is the opening count. Each subsequent denominator is the preceding survivor count. The node ID is the project name plus the one-based position. Its parent is the preceding position, or the project root at level one.

C reconstructs exactly the same 85.7% conditional and 40.0% from-opening forecast as A. The separate 30.21-day figure is the historical mean time outstanding, with each issue capped at 60 days. It controls priority. It is never a probability. A consumer must preserve the shared header and the order of the counts.

## 5. Weight updates

When December replaced November, August replaced July as the latest eligible cohort. For B the older months also moved forward, dropping February. The update log retains both estimates.

| Record | November step | December step | November from opening | December from opening |
| --- | ---: | ---: | ---: | ---: |
| A and C | 88.2% | 85.7% | 50.0% | 40.0% |
| B | 91.8% | 89.8% | 48.7% | 44.0% |

In December's test sample, 13 of 30 issues reached day 30. Eleven reached day 60. The observed step rate was 84.6% and the observed share from opening was 36.7%. These outcomes enter scoring only. One small sample cannot establish calibration.

## 6. Inspect or replay

Run these from the project root with Node.js 22 or later. The first command prints the three structures. The second prints the old and new values, support, direction, interval and evidence change for each node.

```sh
node tests/w01/compare.mjs records 2025-12
node tests/w01/compare.mjs log 2025-12
```

Use any month in 2025. The [decoder](https://github.com/661818yijack/666/blob/main/tests/w01/flow.mjs) expands the three records into a common view. The [schema](https://github.com/661818yijack/666/blob/main/tests/w01/flow.schema.json) defines this study’s six-project shape. It does not require arbitrary 666 problems to fill every slot.
