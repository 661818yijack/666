# Execution contract v1

Base d50200e71c7ddc342e9ab84cce03f821fa4ecdf1 is the sole preparation revision from the preceding handoff, verified at the planning head. The execution attachment used placeholders. The following explicit execution instructions override the proposal where they differ.

- One model completion supplies actions, a proposed target action and three conditional outcomes. The controller independently recomputes and enforces both maxima and the plan's tie rules. A different target invalidates the response.
- Actions are marginal estimates of what participants may do at this decision point. They may overlap. No action sum, residual or path probability is asserted. Conditional outcome classes remain exhaustive at one checkpoint. All estimates are subjective for this case. Unknown action values stop selection. A missing evidence base can be declared by a typed stop. No measured-rate mode.
- Up to three responses per state, twelve total. Preserve invalid responses. No unrecorded replacement of interrupted calls. Use a single writer and immutable numbered records. A crash before recording a response requires the original response or an explicit failure.
- Only EXP-006 forward exploration. The adapter accepts a local command or a Work Mode model turn via JSON text. No provider SDK, token accounting, technical history isolation or background inference is assumed. The session model writes one JSON payload per generated prompt. The stored raw text is the adapter input, not a provider network capture.
