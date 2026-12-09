# CUE 411 — design preparation
Prepared: 2026-12-09T18:26:06.606Z

## Working brief
Person / goal: a stage manager changes real rehearsal cues, keeps incomplete corrections, and hands the whole show desk to the next operator.
Working object: the selected show and its complete cues, notes, original IDs, history, and drafts.
Next decisions: read the cue, correct its full instructions, change its order, cancel or restore it, or continue unfinished work.
Completed result: the change is saved or deliberately left as a recoverable draft; all surrounding work survives.
Devices: 1440 × 900 desktop, 390 × 844 and 320 × 568 phone viewports, native Chrome 200%.
Work that must survive: the complete 407 final workspace and complete alternate, without rewritten text, shortened notes, lost IDs, history, drafts, or media fields.

## Fixed source and Skill
Product baseline: `docs/reviews/v08/actual-refinement-402/candidate`.
Sole design Skill: `docs/reviews/v08/skill-refinement-405/candidate/skills/productive-ui/SKILL.md`.
Decision-specific references read: `refinement.md`, `art-direction.md`, `interaction.md`.
407 verdict, scoring thresholds, native evidence, and all original failures remain sealed and unchanged.

## Actual opportunities carried from 407
1. A long cue places its reorder buttons below all notes. Put an operable menu at the cue number, preserving the existing cue action area and complete notes.
2. A short edit surface has both textarea and body scrolling. Give the document body the scroll and let the same native textarea grow with its content.
3. The initial empty view spends its area on a statement. Make that area the real first-show form, using the existing form/draft/save lifecycle.

## Two material compositions
**A / score:** A continuous, aligned running order. The show identity opens the page, cue times align with the sequence, and the current cue carries pine/lime emphasis. Expanding a cue reads its complete notes in the same flow. The first show is a wide working sheet with the record number at its edge.

**B / folio:** A complete current-cue working page beside the remaining queue. The current cue's time and instructions dominate; the queue is a separate adjacent surface. The first show is a cover-and-page composition with the same native fields and data owner.

Both variants use the identical complete content and shared behavior. Their distinction is working hierarchy, reading order, and allocation of space; palette and typography retain CUE's existing identity.

## Decisions and rejection conditions
- Cue number becomes a visible 44 px menu target for order and cancellation. Reject if its meaning is unclear in actual use, if the menu clips on 320 px, or if moving a cue loses its reading state or focus.
- A single growing native note field stays mounted throughout an edit. Reject if native Undo/Redo, caret reveal, selection, full text, draft recovery, or footer access regresses.
- Empty home mounts the existing native form nonmodally. Reject if creating a first show, importing a complete workspace, exporting a pending draft, or opening Data fails; no parallel save system is introduced.
- A favors fast sequence scanning; B favors sustained reading of one full cue. Choose using the same long cue, phone constraints, actual edit, and ordinary order change. No candidate is selected before rendered comparison.

## Three actions
1. Build the two relevant compositions and the shared cue/editor/first-show changes.
2. Use the same complete primary and alternate workspaces on baseline, A, and B; read and correct the same long cue, reorder it, and create actual first work.
3. Compare desktop/phone/short-screen/native 200% evidence, choose a composition, and verify the concrete changed risks before independent review.

## Runtime state
File-only preparation. No 411 exec, browser, controller, server, or display has been started.
Managed runtime is reserved for 406, 408, and root409 until root grants a slot.
The text candidates exist; local font/license assets will be copied from the fixed source when the slot is granted. They have not yet been rendered.
Process: none. Deadline: not started.

## Inputs
Primary: `evidence/v08/cue-cold-407/downloads/29-recipient-b-final-whole-work.json` — 10 shows, 31 cues, 109 history entries, 3 drafts.
Alternate: `evidence/v08/actual-refinement-402/alternate-original-complete.json` — 8 shows, 29 cues, 61 history entries, 2 drafts.
The file tool rejected reading the alternate's link-backed canonical path. The full native copy retained in 407 at `evidence/v08/cue-cold-407/inputs/alternate-original-complete.json` supplies file-only preparation. Runtime will use and compare the full original values directly.
No hashes or fingerprint mechanism is introduced.

## Concrete changed-risk validation
- Matched 402/A/B screenshots: empty start, populated primary, same long cue, active native editor, alternate; same viewport, full source content, selection, and reading scope.
- 320 × 568 and 390 × 844: menu opens before the notes, long text is fully readable, no horizontal overflow, and footer/control reachability.
- Native Chrome 200%: actual browser screenshot for top-layer dialogs; native caret/end reveal, no doubled scroll. Preserve any page-screenshot discrepancy separately.
- Native edit: paragraph/Unicode/trailing newline, native Undo/Redo, close/resume draft with selection and reading position, save/no-op/revert, full values after native download.
- Order, undo/redo, cancel/restore: original IDs remain attached to the correct full cue, reading state is preserved, menu focus is usable.
- Empty start: type complete show metadata/notes, leave a native draft, use Data, create/save the first show and cue. Import from the inline first-show surface.
- Full native download: direct comparison of every original value, ID, history entry, draft, and media field, recording only deliberate test mutations.
- Existing cold-start and two-recipient behavior remains attributed to 407. This task does not mechanically rerun those unrelated scenarios.
