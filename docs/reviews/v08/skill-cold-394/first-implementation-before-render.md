# First implementation prepared — before rendering

The first candidate text files were written through the file API while waiting for the normal managed-controller handoff. No Phase2 application was launched and no first-impression or adoption score has been assigned.

## Product decision

Person: a stage manager preparing and calling a small theater show.

Working object: today's full cue sheet, its next action, complete notes and unfinished corrections.

Result: the next colleague can identify the show, find the relevant work, correct or finish it and continue the same complete native workspace on another computer.

Existing strengths retained: the pine/paper/lime identity, Manrope Latin with CJK fallbacks, existing cue ordering and meaningful state, native form controls, draft/history model, whole-workspace import/export, and the installed offline route.

First changes: pure presentation sorting puts today's show first; draft state appears in existing show/task entries; an empty show receives a truthful first-work state; the completed-flow button gets explicit readable colors; cue completion moves before long notes; task search and preparation scope bring the relevant list into the working area. Task-search typing retains its native input node.

The storage, record, history, Undo/Redo and import/export implementations are retained from the frozen product.

## Competing compositions

- **Folio:** Cue's complete current note remains in a prominent dark sheet. Its action is above the long text. The adjacent cue list retains the running order.
- **Ledger:** A compact current-cue band leads an aligned running order. Its complete note is available through a native disclosure. The actual full note and correction form are identical to the folio.

The comparison switch is a development URL parameter, not a new product control. Both early states will be opened with the same full native input, current cue, viewport and active correction. The first folio render will be sealed before changing it in response to the picture.

## Pending runtime work

1. Record owned disk usage; compare the frozen source/dist bytes directly; retain one complete primary and alternate input in 394.
2. Use the frozen dist as the baseline at the owned app URL. Apply Skill390's exact text helper with `includeRoot:false` and `true`, inspect both, and retain raw readings. The fixed-root baseline must show an original and actual root font of 16px.
3. Install the prepared candidate at the same owned URL and complete its small original font/license files. Inspect the first rendered states, seal them, then choose/refine a composition.
4. Follow the full intended-work values, ordinary interruption, recovery, touch, offline restart and recipient return journey. Import the alternate complete final branch separately, read all four original drafts and history, and add its planned continuation.
5. Obtain a fresh task review when an agent is available, then seal outcomes and close/drain the controller.

Original 388 files and score stay sealed. The precise root-font method reconciliation lives in `method-reconciliation.md`.
