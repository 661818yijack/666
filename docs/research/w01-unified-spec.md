# Unified scenario profile for W01

Reconstructed study profile. Six ordered project roots each contain six links. A link requires id (project plus slash and one-based depth), parent (root or previous link ID), scenario (project name), weight (conditional probability or null), why (reason) and when (start and end ages in days). Checkpoints are 1, 3, 7, 14, 30 and 60. An issue survives if closure is absent or strictly later than the checkpoint.

Monthly source and frequency basis apply to every link. sampleSize and occurrences are mandatory here. Both use latest then older order. Denominators count eligible parents. Numerators count survivors. For month t use t−4 and pooled t−9 through t−5. Cumulative mass equals half of each window's survival fraction added together. Divide by preceding mass starting at one. A zero parent mass gives null weight. Zero hits with positive support gives zero. An unreachable path retains zero cumulative mass.

Multiply along the validated chain to derive path weight. Depth follows position. Each interval has two outcomes including the implicit closure leaf. Survival at depth six reaches the limit. Changes compare stable IDs across months, with null for no comparison. Keep derived logs separate. Rank day-60 products descending after rounding to 12 decimals, breaking ties in protocol order.

assumptions and stopReason have no triggered requirement in this replay. These and optional impact, cost, duration, dependencies, alternatives and tags have no tested value constraints. The schema checks structure. Reader checks enforce chronology, identities, counts and arithmetic. Neither proves evidence authenticity.
