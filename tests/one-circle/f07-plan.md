# F07 frozen design

Use both original no-context rows in their original positions and ten new rows in the other slots, in file order. Columns follow the existing fixture through the two opposite readings. No hints, case names or labels in model inputs. Each run has 12 complete sources, 24 single-condition probes using the real Step 02 shape and empty references. The test concerns classification, not free generation.

Run the restored guided matrix and the candidate on identical inputs with Gemma 3 4B IT Q4_K_M, seed 42, greedy, 36 tokens, fresh histories, 12 sequences. Log all attempts via progress.mjs. Compare old and new cohorts separately. Require strictly more correct judgments on both, no additional misses or false alarms, no lost correct violation detection or previously accepted faithful readings. Count invalid responses as failures. Record acceptance of valid alternatives, uncertainty and justified abstention as flexibility proxies. Check generation and scenario limits independently. Keep the old full matrix and results. Verify identical guidance outside prompt-only cases. Blind a second model to gold labels and arm identity for an independent review of the interpretations.

Freeze before changing guidance. Disclose any follow-up runs and distinguish first exposure from retesting. Report separately if the primary gate fails. Do not claim better free generation.
