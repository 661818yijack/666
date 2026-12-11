# 001 · Repository layout

12 December 2026 · Initial layout · Stage 1

## Question at level 0

Where should the project keep its six views, requirements and checks so a change to one assumption reaches every view?

## Six criteria

| ID | Check |
| --- | --- |
| C1 | A visitor can find the prototype from the README. |
| C2 | The prototype opens directly in a browser without a build. |
| C3 | All six views use one set of assumptions and exclusions. |
| C4 | A reader can identify the current requirements and recover the earlier draft. |
| C5 | The checks run against the same file a visitor opens. |
| C6 | A contributor can locate the design decision without searching through the code. |

## Six layouts through six levels

Read down one column to follow a choice. Level 3 is an assumption. Levels 4 to 6 describe possible consequences for the first release.

| Level | A · Flat root | B · Folder per view | C · Folder per release |
| --- | --- | --- | --- |
| 1 · Choice | Put everything in the root. | Give each view its own directory. | Copy the project for each release. |
| 2 · Effect | Every item appears together. | Each view has an obvious home. | Each snapshot is easy to find. |
| 3 · Assumption | More drafts will arrive. | The views still share one state. | A shared defect needs a fix. |
| 4 · Consequence | Earlier and current briefs compete for attention. | Each folder must connect to the same state. | Contributors must work out which copies to patch. |
| 5 · Risk | Readers may use an obsolete draft. | Copying a model into each view can make them disagree. | A test can run on a different copy from the demo. |
| 6 · Decision | Separate history from current work. | Revisit when the views need independent modules. | Use Git for code history. Keep the supplied earlier brief as a document. |

| Level | D · Folder per direction | E · Source and build output | F · Group by purpose |
| --- | --- | --- | --- |
| 1 · Choice | Separate forward and reverse analysis. | Maintain source and generate a site. | Use web, docs and tests. |
| 2 · Effect | Each direction has a starting point. | Developers can edit smaller source files. | The prototype has one entry point. |
| 3 · Assumption | Users can change direction on a path. | The project still ships one portable file. | All views fit in the existing file. |
| 4 · Consequence | Paths and exclusions must cross the boundary. | A build must keep both copies in sync. | A single change can reach all views. |
| 5 · Risk | Switching direction can lose context. | A visitor can open stale output. | A large export can become hard to edit. |
| 6 · Decision | Keep direction in the analysis. | Revisit when a repeatable build simplifies edits. | Use F now. Test the file that visitors open. |

## Decision

Use layout F. The [README](../../README.md) points to [the prototype](../../web/index.html) and the [current draft](../666-project-v0.2.md). Keep the [first draft](../history/666-project-v0.1.md) in history. The [tests](../../tests/views.test.mjs) read the portable prototype directly.

The number six limits the design exercise. Each directory has a job. The project can add a directory when new work needs one.

## When to revisit

If changes to one view repeatedly require edits to unrelated parts of the export, reopen E. Keep the portable output and run the same checks on it. If two views need separate release cycles, compare B with E in a new stage.
