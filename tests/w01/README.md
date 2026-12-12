# W01 comparison for EJ review

Baseline [661818yijack/666 at 6ed8bc6b](https://github.com/661818yijack/666/tree/6ed8bc6b4c5b3b536f0211fb6ffc87830df2cf50/tests/w01). All baseline files in this folder come from that revision. Main was identical when checked. No production changes or Stage 5 evaluation.

Run in this directory with Node >=22, Python >=3.10 and jsonschema 4. Tested on Node 24 and Python 3.12.

    node compare.mjs > replay.json
    cmp results.json replay.json
    python3 -B experiment.py

The experiment verifies all seven manifest digests, reproduces B and runs verify.py before computing unified forecasts. summary.json contains totals and monthly sizes. comparison.json separates derived values and changes from unified.json. rankings.json uses zero-based protocol project order. validation.json pairs schema acceptance and combined acceptance. Each case mutates January, except zeroThenUnknown which is a valid synthetic series with zero survivors. The semantic check tests internal consistency, not authenticity. Replay separately checks both sets of counts against each other.

## Reconstruction choices

No frozen unified implementation was assumed. unified.schema.json is a W01-specific profile. scenario repeats the repository name. basis and source inherit from the monthly header. Counts are conditional on frequency evidence and mandatory here. Each vector orders latest then older, with eligible parents as sampleSize. assumptions and stopReason are unused here. Their triggers and optional field types remain unspecified. The scenario root represents opening. Validated chain order determines depth. Each interval has a survival branch and an implicit closure leaf. Survival ends at the configured depth limit. Weight change compares the same ID to the prior forecast. This does not test arbitrary trees.

For forecast month t use t−4 and pooled t−9 through t−5. Blend cumulative fractions equally before dividing by prior mass. Score individual outcomes strictly beyond each day, conditioning on reaching the prior day. All methods have full support here. Rank decoded day-60 mass at 12 decimals with project order breaking ties. Coverage uses capped issue-days, equivalent to the baseline ratio of sums of project means with equal sample sizes.

## Findings

All 432 weights and 432 decoded products match exactly. B's directly stored cumulative value differs from the product in 19 cells by at most 5.56e-17. All 12 complete rankings match. Opening and conditional Brier are 0.2236892233 and 0.1207742185. Coverage is 41.566672%. Score and coverage differences below 2e-16 arise from summation order. No quality gain.

Both profiles accept 13 valid sets. Schema rejects 3 of 10 invalid sets and combined validation rejects 10. These deliberately selected cases do not estimate a population rate. Unified removes stored levels and cumulative checks but requires traversal, header inheritance and aligned count vectors.

Compact UTF-8 JSON.stringify across 12 bundles gives 102415 B bytes and 102126 unified bytes. Unified is smaller in 9 months. Shared issue files add 225715 to either. Code, schema, logs and report excluded. U_index_sensitivity substitutes numeric scenario indices only to illustrate representation cost. It is outside the tested string schema and is not a matched headline result. No general size advantage established. The retrospective early-month sample and snapshot closure timestamps limit generalization. Review only. Decision pending EJ.

## Publication verification

From repository root run the following in a clean checkout. The last command should produce no diff.

    cd tests/w01
    python3 -B experiment.py > /tmp/w01-replay.log
    cmp run.log /tmp/w01-replay.log
    python3 -B audit.py > /tmp/w01-audit.json
    cmp audit.json /tmp/w01-audit.json
    git diff --exit-code -- .

audit.py independently computes integer survival counts and exact rational scores. It checks the saved validation matrix against expected outcomes. The paired mutation tests themselves run in experiment.py. The new publication files include this README, experiment.py, audit.py, run.log, audit.json, unified.schema.json, unified.json, summary.json, validation.json, comparison.json and rankings.json. Other study inputs and baseline scripts are inherited.
