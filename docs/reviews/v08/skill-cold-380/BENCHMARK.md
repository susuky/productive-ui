# Recorded before / after observations

The comparison uses the full 22,627-byte original native workspace: six shows, twenty tasks and two drafts. Source, native values and bytes were aligned before new rehearsal work was added. Measurements are automation observations; no human speed estimate or quality score is calculated.

| Operation | Original | Frozen result | Raw evidence |
|---|---|---|---|
| Same original import/export | All values and bytes equal | All values and bytes equal | before-full/before-benchmark.json; journey-3/results.json |
| Read/edit at 1440, 390, 320 | Captured and operated | Captured and operated | matrix-before-1; final-screen |
| Full note Save/reload | Operated | Operated with full revision history | before-full; journey-3 |
| Completion Undo/Redo | Operated | Operated | before-full; matrix-candidate-2 |
| Manual order without changing saved time | No corresponding control in original | Order changed, reloaded, undone and redone | journey-3 |
| Full old-version restore | Original text log | Full old values displayed and restored; restore undone | journey-3 |
| Archive and restore | No corresponding control in original | Operated with all records retained | journey-3 |
| root200 / body200 fixed root | Both modes at each width | Both modes at each width | matrix-before-1; matrix-candidate-2 |
| Native Chrome200 | Actual keyboard zoom, qualified captures | Actual keyboard zoom, qualified captures | matrix-before-2; matrix-candidate-2; final-screen |
| Trusted touch | Operated | Operated | matrix-before-2; matrix-candidate-2 |
| Whole browser/server cold offline | Original full native unchanged; offline Save | Final full native unchanged; offline Save | matrix-before-2; cold-2 |
| Two empty recipient exports and restores | Original native export/import exercised in baseline | Both exported zero before offline restore; useful work added between | cold-2 |
| Original two drafts | Retained in original native | All original values and serialized bytes retained | preservation.json |

The final native is 49,499 bytes: seven shows, twenty-five tasks and four drafts. All original show/task IDs and original history entries remain. The complete value-difference file lists the actual note, owner, order, view, undo/redo and new-work changes with full original values.

The first complete result added redundant key/saved metadata to one legacy draft after edit/revert. The final source updates the existing draft in its original shape. Both the earlier full native and corrected final native remain in evidence.

The Skill's audit/measure returned a native-dialog false positive after document scrolling. The actual top-layer dialog and its controls are visible and clickable. The complete raw reports, bounding values and minimal page are preserved under dialog-top-layer; DIALOG-REPRO.md gives the exact reproduction and correction criterion.

Existing repository check and app.js/sw.js syntax checks exited 0. The repository check also printed historical broken-link warnings outside this product; its full stdout is retained.

Source decisions and first faults remain in DESIGN-NOTES.md and the raw evidence. Independent reviewers supply quality judgments.
