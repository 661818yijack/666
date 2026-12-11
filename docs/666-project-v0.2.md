---
format_version: 1
profile: requirements
profile_version: 1
id: s666.system
level: system
status: draft
problem:
  text: >-
    A single recommendation can hide the conditions that make it useful.
    A long list of possibilities can hide the decision that matters.
  source: {kind: stakeholder, ref: brief.purpose}
purpose: >-
  Help the user compare possible outcomes or causes, reject paths that do
  not apply, and make a decision with the relevant assumptions in view.
assumptions:
  - The starting question is at level zero. Each link adds one level.
  - The six-item limit applies to one stage of an analysis.
  - A stage uses one stated rule to count the width of its branches.
  - A path can end before level six under the proposed stop conditions in the body.
requirements:
  - id: s666.system.r01
    type: functional
    statement: >-
      When the user gives a goal or a problem, 666 shall divide it into
      at most six distinct requirements or problem elements per stage.
    source: {kind: stakeholder, ref: brief.limits}
    verification:
      method: demonstration
      expected: >-
        For seven independent constraints, the user can locate all seven
        across stages. Each stage has at most six active constraints.
      fails_if: Two independent constraints share a label only to meet the limit.
  - id: s666.system.r02
    type: functional
    statement: >-
      In forward analysis, 666 shall map the possible outcomes of each
      choice to the decisions that follow.
    source: {kind: stakeholder, ref: brief.forward}
    verification:
      method: judgment
      expected: >-
        For one layout with two plausible outcomes, the reviewer can trace
        each outcome to the next design decision.
      fails_if: The output lists layouts without explaining what each choice changes.
  - id: s666.system.r03
    type: functional
    statement: >-
      In reverse analysis, 666 shall trace an observed problem through
      successive possible causes.
    source: {kind: stakeholder, ref: brief.reverse}
    verification:
      method: demonstration
      expected: >-
        Given two plausible causes of a wrong result, the user can follow
        either cause to a possible explanation for that cause.
      fails_if: The analysis gives a repair without a path back to the observation.
  - id: s666.system.r04
    type: quality
    statement: >-
      For each proposed outcome or cause, 666 shall identify its basis
      as evidence, an assumption, or a combination of the two.
    source: {kind: derived, ref: brief.assumptions}
    verification:
      method: inspection
      expected: >-
        A reviewer can identify the observation and the additional assumption
        that a proposed explanation depends on.
      fails_if: A prediction or an unverified cause appears as an observed fact.
  - id: s666.system.r05
    type: constraint
    statement: >-
      666 shall keep at most six alternatives active in each group
      defined by the width rule for the stage.
    source: {kind: stakeholder, ref: brief.limits}
    verification:
      method: test
      expected: >-
        Two parents each have four alternatives. A limit per parent permits
        all eight. A limit per level permits only six at that level.
      fails_if: A seventh alternative is active in the same counting group.
  - id: s666.system.r06
    type: functional
    statement: >-
      For each active path, 666 shall follow the links to level six
      unless a stated stop condition applies sooner.
    source: {kind: derived, ref: brief.depth}
    verification:
      method: demonstration
      expected: >-
        A case with six dependent consequences reaches level six.
        A shorter path ends with the reason for the stop.
      fails_if: The path ends without a reason or repeats a point to fill a level.
  - id: s666.system.r07
    type: functional
    statement: >-
      When an item exceeds a stage limit, 666 shall place it in a
      separate stage linked to its point of origin.
    source: {kind: derived, ref: brief.stages}
    verification:
      method: test
      expected: >-
        In separate cases, add a seventh element, alternative or link to a
        full group or path. Each new stage links back to the correct origin.
      fails_if: A continuation loses its parent or appears at level seven in the first stage.
  - id: s666.system.r08
    type: quality
    statement: >-
      When the user selects two paths for comparison, 666 shall show
      their common origin, first difference and outcomes in one view.
    source: {kind: derived, ref: brief.website}
    rationale: Use Paired paths for a direct comparison. The other views serve different tasks under D04.
    verification:
      method: demonstration
      expected: >-
        For two paths that split after level three, the user can identify
        the shared point, both level-four alternatives and both outcomes
        without reconstructing the paths from separate replies.
  - id: s666.system.r09
    type: functional
    statement: >-
      When the user changes an assumption or excludes a scenario,
      666 shall update only the paths that depend on that change.
    source: {kind: stakeholder, ref: brief.filter}
    verification:
      method: test
      expected: >-
        Change a level-three assumption. The affected conclusions at levels
        four to six reflect the change. An independent path stays intact.
        Excluding the changed branch removes its conclusions from comparison.
      fails_if: An excluded assumption still supports an active recommendation.
  - id: s666.system.r10
    type: constraint
    statement: >-
      666 shall treat a choice as final only when the user explicitly selects it.
    source: {kind: stakeholder, ref: brief.authority}
    verification:
      method: test
      expected: >-
        The decision stays open after an AI recommendation and after the
        user excludes all but one path. It closes when the user selects a path.
agent:
  decision_freedom: >-
    The AI can choose relevant scenarios, group related items and propose
    alternatives. It can recommend a choice and explain the trade-off.
  boundary_refs: [s666.system.r01, s666.system.r04, s666.system.r05, s666.system.r10]
  outcome_refs: [s666.system.r02, s666.system.r03, s666.system.r08, s666.system.r09]
  stopping_refs: [s666.system.r06, s666.system.r07, s666.system.r10]
  evaluation:
    context: A new design decision and an observed failure with competing explanations.
    approach: >-
      Check counts, links and user selections directly. Ask a reviewer
      whether each link explains how the previous point affects the next one.
    uncertainty: The analysis can miss a relevant path. A plausible cause can be wrong.
out_of_scope:
  - Automatic implementation, testing and release of the selected design.
  - Selection of a hosting service, model or fixed page layout in this draft.
---

# 666 · 六六六

Project description, objectives and core requirements · Draft 0.2 · 12 December 2026

## Project description

666 helps a person answer two questions. What could happen if I choose this option? What could explain the result I see?

The user starts with a goal or an observation. The AI divides it into parts and draws a tree of possible decisions, outcomes or causes. Each link explains why the next point matters. The user can correct an assumption, rule out a scenario and compare the paths that remain. The user makes the final decision.

The first design problem is the 666 website itself. How can a person compare two possible futures on a phone and still see where they diverge? EJ chose to keep six views of one decision tree. The user can change the view as the question changes.

### What the three sixes mean

| Dimension | Limit in one stage | What counts |
| --- | --- | --- |
| Scope | Up to 6 | Requirements for a goal or elements of a problem |
| Width | Up to 6 | Alternatives in the group defined by the width rule |
| Depth | 6 levels | Successive links from a choice to an outcome or from an observation to a possible cause |

A stage is one part of the analysis. This draft counts the starting question as level 0. One link takes the user to level 1. A continuation from level 6 starts a new stage with a link back to the previous path.

This draft proposes three reasons to stop early. The user rules out the path, the question has an answer, or a missing fact prevents further analysis. The last point gives the reason. If a fact is missing, that point names the fact.

The ten project requirements describe 666 itself. The scope limit applies to the items a person examines together in one stage.

## Objectives

| ID | Intended result for the user |
| --- | --- |
| O01 | Identify the few requirements that can change a decision. |
| O02 | See consequences that emerge several decisions after the first choice. |
| O03 | Trace a failure to possible causes and see which claims still need evidence. |
| O04 | Remove a scenario that does not apply without losing useful work on other paths. |
| O05 | Compare paths in a clear, visually appealing view and explain the final choice. |

## Ten core requirements

Each short ID points to the full requirement, source and verification check in the YAML header. For example, R01 refers to `s666.system.r01`.

| ID | Capability | Required result | Objective |
| --- | --- | --- | --- |
| R01 | Problem breakdown | Each stage contains up to six distinct requirements or problem elements. | O01 |
| R02 | Forward analysis | Each choice leads to possible outcomes and the decisions they create. | O02 |
| R03 | Reverse analysis | Each path starts with the observed problem and traces possible causes one level at a time. | O03 |
| R04 | Evidence and assumptions | The user can see which evidence or assumptions support each outcome or cause. | O02, O03 |
| R05 | Branch width | Each group has at most six active alternatives under the current width rule. | O01 |
| R06 | Path depth | Each active path reaches level 6 or gives a reason for an earlier stop. | O02, O03 |
| R07 | Linked stages | Each item beyond a limit remains accessible in a new stage linked to its origin. | O02, O03 |
| R08 | Visual comparison | One view shows where two paths start, where they split and how they end. | O05 |
| R09 | Branch revision | A correction or exclusion changes only the paths that depend on it. | O04 |
| R10 | User decision | A choice becomes final only when the user selects it. | O05 |

## D04 · Keep all six views

EJ chose to keep all six views on 12 December 2026. Each view presents the same analysis. A user can change views without starting a new stage. The width and depth limits apply to the tree.

### Proposed guide for selecting a view

| ID | What the user asks | View | What to look for |
| --- | --- | --- | --- |
| V01 | What could each option lead to? | Outcome cards | Scan possible results. Open one to trace its assumptions. |
| V02 | Where did these paths split? | Branch map | Find the common parent and the choice that separates the paths. |
| V03 | What happens next if I take this path? | Reading path | Follow one chain of consequences or possible causes. |
| V04 | How do these two options differ? | Paired paths | Compare two paths at the same depth and inspect both outcomes. |
| V05 | What happens at level four across all paths? | Route map | Move between paths at a selected level. Each stop represents depth. |
| V06 | Which directions can we explore from this goal? | Orbit | Start from the shared question and select a direction. |

A view describes how the user examines the tree. The direction of analysis describes the question. For example, Reading path can follow the consequences of a choice or trace the possible causes of a failure.

### Proposed behavior when the question changes

The AI suggests a view for the task. The user can select any view. Keep a manual selection until the user requests a different view or accepts a suggestion. A change of view preserves the current stage, branch, assumptions, exclusions and decision status.

A view can also appear as a candidate in the website design exercise. Ruling out Orbit as the opening screen leaves Orbit available as a way to inspect the remaining choices.

### Check across views

1. In Orbit, select the Branch map proposal.
2. In Reading path, change the level-three assumption from “Needs zoom” to “Fits screen”.
3. In Paired paths, compare Branch map with Reading path. Only the consequences of the changed assumption differ.
4. Rule out the Orbit proposal as the opening screen.
5. Use the Orbit view to inspect the remaining choices. The Orbit proposal stays excluded.
6. Return to Reading path. The revised assumption still applies. The design decision stays open.

The six views are a project decision. The task mapping and switching behavior are proposals for review. The ten core requirements retain their existing IDs and statements.

## First design exercise

How should the 666 website present a decision tree on a phone?

Assume that the user wants to compare two branches while reading a long path. The following paths are predictions for design review. A user study could test them.

| Level | A · Show the full tree first | B · Show one path first |
| --- | --- | --- |
| 1 | The page opens with all branches visible. | The page opens with the selected path. |
| 2 | More branches leave less space for each label. | Each label can use the width of the screen. |
| 3 | The user may zoom in to read one label. | The user may read down to level 6 without zooming. |
| 4 | Zooming can move the other branch off screen. | The other branch may stay out of sight. |
| 5 | The user may lose the common parent while moving between branches. | The user may miss a choice that changes the outcome. |
| 6 | Should the page keep the common parent visible or show a small overview? | Should the page show a branch count or a preview of the other choice? |

Suppose the user corrects level 3 of path A. All labels are readable without zooming. The reason for adding an overview at level 6 now needs review. The concern about hidden choices in path B still applies.

For reverse analysis, start with a report that a user missed an alternative. The branch could have been outside the visible area. Why? The page could have kept the previous zoom setting. A second possibility is that both labels looked alike. A screen recording could help distinguish the two explanations.

## Open design decisions

| ID | Decision | Why it matters |
| --- | --- | --- |
| D01 | Count six alternatives per parent or across a whole level? | Two parents with four choices each fit under the first rule. The second moves two choices to another stage. |
| D02 | Should the user select the width rule or let the AI propose one for each stage? | A user may want a broad survey first and a detailed comparison later. |
| D03 | How should the next stage appear? | A linked tab, a new view or an expanded branch can each preserve the path in a different way. |
| D05 | When should 666 change the view automatically? | A user may want a suggestion or may prefer to stay in a view during a comparison. |

## Source notes

The references below identify topics in EJ's 666 project discussion. A derived requirement translates an idea into a proposed behavior for review.

| Reference | Source idea |
| --- | --- |
| `brief.purpose` | A direct answer can omit the scenarios that make a solution fit. |
| `brief.limits` | Limit the active requirements, width and depth to six. Keep the analysis flexible. |
| `brief.forward` | Start with a new goal. Follow a choice through its possible consequences. |
| `brief.reverse` | Start with a problem. Ask why each possible cause could occur. |
| `brief.assumptions` | Each new prediction can depend on an earlier assumption. |
| `brief.depth` | Look six levels ahead so the analysis goes beyond the first suggestion. |
| `brief.stages` | Continue beyond six in another stage. Tabs are one possible design. |
| `brief.website` | Use 666 to explore how its own website can be useful and attractive. |
| `brief.filter` | Let the user reject scenarios that do not apply and revise an earlier assumption. |
| `brief.authority` | The AI presents possibilities. The person decides which one fits. |
