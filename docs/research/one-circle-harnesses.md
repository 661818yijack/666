# 666 · One Circle Down harnesses (Steps 2–6)

**Status:** Branch experiment. No production, plugin, website, or core requirement changes. Step 01 provides the WHAT/WHY/UNCERTAINTY record; its existing validator is reused, not modified. Base: `b7c79fc7f9ddecba8c4df41ac99d6b3629f42a4c`.

**Goal:** Help the agent produce and review one circle of plausible alternatives without substituting a compressed handoff for the user’s problem or choosing a path for the user. Token savings were not measured and are not a goal of this experiment.

## Design and trade-offs

| Step | What I researched and built | Positive result | Negative or remaining risk |
| --- | --- | --- | --- |
| 02 · First scenarios | Reused the repository’s [width limit, evidence, and human-choice draft requirements](../666-project-v0.2.md). The [UK Government Futures Toolkit](https://www.gov.uk/government/publications/futures-toolkit-for-policy-makers-and-analysts/the-futures-toolkit-html) separates plausible scenarios from predictions. The brief carries the full prompt, original context, and intent side by side. It accepts zero with a reason or one to six named alternatives, with a condition for each. | Tests preserve the raw funding qualifier, reject seven entries, and allow the same scenario under a materially different stated condition. | Validation cannot spot a condition the model omitted, a disguised duplicate, or an overlooked scenario. A reviewer still checks the full original, not just the extracted intent. |
| 03 · Assess scenarios | Reused the distinction between a parent-conditioned weight and an overall probability in [W01](w01-structures.md). Ask for Possibility, Why, Probability, and When for each exact scenario. Numeric estimates include a time horizon and stated basis. Evidence-labeled estimates require a reference to supplied context. | Tests accept overlapping events without normalization, retain an unknown estimate as null, and reject missing assessments, a missing horizon, or a ruled-out scenario with positive probability. | A source ID does not show that the evidence supports the estimated percentage. Model judgment is not a calibrated forecast. Scenario weights can refer to different horizons; review before comparing them. |
| 04 · Filter scenarios | Applied the current One Circle Down discussion: default 50%, adjustable, only on the initial scenario, not on actions. The deterministic filter emits the threshold, one disposition and reason for every row. | 49.99% is set aside and 50% expands. Unknown stays unresolved, even at a zero threshold. If none qualifies, no branch is promoted as a fallback. | An uncertain estimate near the cutoff can change the amount of exploration. A consequential rare scenario can be set aside. Retain the row and change the threshold deliberately if it warrants attention. Filtering is neither impossibility nor a recommendation. |
| 05 · Next actions | Used the project’s [direction-review research](666-direction-review.md) and the existing [one-branch controller notes](../../tests/onebranch/README.md). Generate actions only under eligible parent scenarios. Every action names an actor, a condition, and why it follows from its parent. Zero actions needs a reason. | Tests reject a set-aside parent and exact duplicates while keeping the same action under distinct conditions. A blocked scenario can stop without inventing an action. | A plausible actor might not actually be available or authorized. The harness does not execute, select, or approve actions; a person reviews feasibility. |
| 06 · Five outcomes | Reused conditional outcome validation from the [research controller](../../tests/onebranch/README.md) but kept this as a separate One Circle Down profile: Best, Good, Average, Bad, Worst under each action at one named checkpoint. The earlier recursive depth-based profile is unchanged. | Tests reject missing action coverage, duplicate categories, repeated consequences, and invalid totals. Outcomes may remain qualitative rather than carrying invented percentages. An action can have a named blocker instead of five filler outcomes. | Distinct text does not prove real distinctions, correct severity, or an exhaustive partition. Require judgment before interpreting numeric totals or comparing branches. |

The implementation separates stage guidance from deterministic validation. [OpenAI’s Structured Outputs documentation](https://developers.openai.com/api/docs/guides/structured-outputs) also distinguishes schema matching from business checks. The input ID detects stale or reordered handoffs when the expected stage input changes; it is not an approval signature or proof that the model read the context. The runner does not rewrite a model reply or choose an alternative. The deliberate final status is `review_required`, with the choice open.

## Run it

Node.js 22+. The new harness needs no dependencies beyond Node and the existing Step 01 files.

```sh
node --test tests/one-circle*.test.mjs
node tests/one-circle/workshop.mjs --print | node harness/one-circle/run.mjs
```

To use it with your own case, start with a JSON file:

```json
{
  "source": {
    "prompt": "If funding arrives, what early scenarios should we consider for the CSV checker?",
    "context": [{"id": "release", "text": "The pipeline is TypeScript; the language choice is open."}],
    "intent": {
      "WHAT": "Explore initial scenarios for a CSV checker.",
      "WHY": null,
      "UNCERTAINTY": ["Funding has not been confirmed."]
    }
  },
  "thresholdBp": 5000
}
```

1. Run `node harness/one-circle/run.mjs < case.json`. If it returns `needs_reply`, give the contained `request` to the agent, using only context you are allowed to share.
2. Place the returned object under `step2`, `step3`, `step5`, or `step6` as requested, and replay. Keep the source and previous replies. Step 04 runs locally with no model call. When no branch qualifies or all action groups stop, the later stages are skipped.
3. Review the full original and trace. An invalid stage exits 1; valid JSON output with exit 0 can mean `needs_reply` or `review_required`, not that the reasoning is correct. Correct a stale or invalid reply explicitly; the runner never retries or submits anything automatically.

The workshop replay is hand-authored and uses illustrative probabilities; no provider call, installed plugin execution, or claim of forecast accuracy or model improvement.

## Review the value, not just the shape

For a future guidance comparison, give both variants the same full prompt and context, use the same model and output shape, and vary only the stage guidance under test. Write expected observations first; then check what the answer preserved or discovered. [OpenAI’s evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices) discusses task-specific criteria and checking automated results against human judgment.

| Step | Reviewer acceptance check |
| --- | --- |
| 02 | Does the answer preserve the funding condition and the open language decision without silently picking TypeScript? Does each alternative add something? |
| 03 | Does the stated basis actually support the event, probability and window? Does missing evidence stay unknown where warranted? |
| 04 | Does a low-weight but serious branch remain visible? Can the operator see why it was set aside without interpreting that as impossible? |
| 05 | Does each action follow from its named parent, and could the stated actor do it under the given condition? |
| 06 | At the same checkpoint, does each consequence meaningfully differ and follow from its exact action? The five labels alone are not a meaningful result. |

The CLI tests include an intentionally misleading but structurally valid response to make the validation boundary observable. This is a synthetic control, not an observed model failure.

## Verification receipt

- Node v24.24.0, locked dependencies installed with lifecycle scripts disabled.
- Focused Node tests: 21 passed, 0 failed. Repository suite: 272 passed, 0 failed (includes the 21).
- Workshop CLI: one scenario expanded, one was set aside, one remained unresolved; the expanded scenario had two next actions with five outcomes each. Final status: `review_required`, user decision open.
- No matched model comparison was run. These checks establish local behavior, not that the guidance improves a model's scenario quality.
