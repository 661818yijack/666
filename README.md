# 666 · 六六六

Explore a decision up to six levels deep. Start with up to six requirements or problem elements, consider up to six alternatives in a group, and follow each path through six levels. Further exploration continues in a linked stage.

This project uses its own first design question as an example. How should 666 present a decision on a phone?

## Try the prototype

Download [web/index.html](web/index.html) and open it in a browser. You can also open the file directly after cloning the repository. No build step is needed.

1. Select “Follow one path” and choose “Branch map”.
2. At level 3, change “Needs zoom” to “Fits screen”.
3. Switch to “Compare two options”. Compare Branch map with Reading path. The consequences at levels 4 to 6 change for Branch map.
4. Open the active options and rule out Orbit as the opening screen. Close the options and choose “Explore from the goal”. You can still use Orbit to inspect the remaining proposals.

The example uses prepared scenarios. It demonstrates the interface and keeps changes in memory during the session. Live AI analysis and automatic view selection are future work.

## Six views of one decision

| To answer this question | Use this view |
| --- | --- |
| What outcomes are possible? | Outcome cards |
| Where did the paths split? | Branch map |
| What follows from this choice? | Reading path |
| How do these two options differ? | Paired paths |
| What happens at the same depth on other paths? | Route map |
| Which directions can I explore from this goal? | Orbit |

## Read the project documents

- [W01 results](docs/research/w01-results.md) compare three ways to record and rank probabilities on 3,780 GitHub issues. Download the [interactive replay](docs/research/w01-view.html) and open it in a browser. Inspect the [data structures](docs/research/w01-structures.md) or read the [frozen plan](docs/research/w01-plan.md).
- [Stage 4.7 E](docs/research/s04-7e-results.md) compares direct scenario exploration with Five Whys and First Principles. Read the [24 forecasts](docs/research/s04-7e-forecasts.md) alongside the [experiment plan](docs/research/s04-7e-plan.md).
- The [Stage 4.7 results](docs/research/s04-7-results.md) compare related examples and verified drafts on six software tasks. The [frozen plan](docs/research/s04-7-plan.md) specifies how each comparison is scored.
- The [Stage 4.6 results](docs/research/s04-6-results.md) show how Compact covered 18 proposals in 8 review calls and when Full’s explicit destinations help.
- The [Stage 4.6 plan](docs/research/s04-6-plan.md) keeps both algorithms and separates the effect of batching from how each version handles a proposal.
- The [compact 666 algorithm](docs/research/666-compact.md) uses three outcomes per proposal. Only an accepted change adds a level.
- The [recursive algorithm study](docs/research/666-direction-review.md) tests model review before deterministic evaluation. It includes [24 examples and a step-by-step trial](tests/research/direction-review.json).
- The [Stage 4.5 results](docs/research/s04-5-results.md) cover the 16 saved answers and four rejected pilot replies. The report explains why a Stage 4.6 trial is recommended.
- The [Stage 4.5 plan](docs/research/s04-5-plan.md) proposes how to track changes and explain why each branch stops before the Stage 5 comparison.
- The [Stages 1–4 review](docs/research/666-s01-s04-review.md) summarizes what the original eight answer pairs can show.
- The [S04 report](docs/research/s04-results.md) includes all eight 666 responses and the word counts for both runs.
- The [S03 baseline report](docs/research/s03-results.md) pairs each of the eight trial requests with its first answer and records the limits of the comparison.
- [S02 experiment results](docs/research/s02-results.md) show how six open questions and two controls passed the [trial preparation plan](docs/research/s02-plan.md).
- [S01 experiment results](docs/research/s01-discovery.md) explain which requests to explore with 666, based on 300 prompts across 50 categories.
- [Current EJJ-MD draft, v0.2](docs/666-project-v0.2.md) covers the objectives, ten requirements and the decision to retain all six views.
- [First draft, v0.1](docs/history/666-project-v0.1.md) preserves the original definition.
- [Repository layout decision](docs/decisions/001-repository-layout.md) applies 666 to six possible folder structures.

## Run the checks and build the plugin

Use Node.js 22+ from the repository root. Install locked development dependencies for schema checks (Ajv), archive processing (fflate) and Unicode case folding in the [one-branch controller](tests/onebranch/README.md).

```sh
npm ci --ignore-scripts
node --test tests/*.test.mjs
node tools/package_plugin.mjs 666-plugin.zip
```

Choose a new output filename for each build. The [builder](tools/package_plugin.mjs) includes six files from [plugin/](plugin/). The manifest is at the ZIP root. Skill 01 includes its instructions, Preflight and output validation scripts, and their separate schemas. The [package test](tests/plugin-package.test.mjs) checks reproducibility, the allowlist, source bytes and both extracted scripts.

### Check a Skill 01 answer

```sh
node plugin/skills/666-first-principles/scripts/validate-output.mjs < answer.json
```

The script accepts one JSON object on stdin. Exit 0 means structural success. Exit 1 reports the first error with a path and reason. The result is separate from the original answer. The module exports `validateRaw(text)` and `validateOutput(object)`. Use the raw entry point to catch duplicate keys. WHAT and WHY accept nonblank text or literal null. UNCERTAINTY accepts up to three nonblank strings. The JS checks enforce 400 and 240 UTF-16 code units respectively and reject obvious step lists. The [schema](plugin/skills/666-first-principles/schemas/output.schema.json) counts characters, so it alone cannot enforce those Unicode boundaries.

Both packaged scripts run on Node without npm dependencies. Installation alone does not invoke either one. [Preflight](tests/skill01/preflight.md) checks evidence spans. Compare the answer with the prompt and supplied context separately using the [review criteria](tests/skill01/results.md). Even a structurally valid answer can invent a cause or reopen a settled decision.

### Research checks

Run `node tests/w01/compare.mjs` to reproduce the [W01 results](tests/w01/results.json) offline. Add `records 2025-12` to inspect the three records or `log 2025-12` to follow the changes at each level. Use any month in 2025. Run `node tests/w01/verify.mjs` for independent scoring and schema checks.

Run `node tests/s047e/compare.mjs` to verify the input and response hashes and reproduce the scenario comparison. The [replay tests](tests/s047e-results.test.mjs) check the saved scores and the forecast collection.

Run `node tests/s047/score.mjs` to replay the 24 Stage 4.7 sessions. The [coverage check](tests/s047/coverage.mjs) probes untested transitions. Run `node tests/s047/crosscheck.mjs` for an independent score.

Run `node tests/s046/compare.mjs` to replay both routing policies on both sets of recorded reviews. The [Stage 4.6 checks](tests/s046-results.test.mjs) verify the traces and [saved comparison](tests/s046/results.json) without new model calls.

The [Stage 4.5 checks](tests/s045-results.test.mjs) verify the saved readings, pilot records and failure diagnosis. Run `node tests/s045/recorder.mjs check` to replay the recorded outcomes locally.

The [input checks](tests/s02.test.mjs) verify the frozen requests, reader assignments and recorded classifications. The [baseline checks](tests/s03.test.mjs) verify the ordinary responses. The [Stage 4 checks](tests/s04.test.mjs) verify the 666 responses and the matching inputs across both runs. The [prototype checks](tests/views.test.mjs) exercise the interaction logic in the exported prototype. For a visual check, repeat the example above on a phone and a desktop. Confirm that the controls stay visible and the same assumptions follow you across views.
