# Film 383 implementation and UI verification

## Result

The candidate fixes service-aware progression, explicit native undo/redo history, delivery completion placement, duplicate empty-state actions, desktop reading density and true text enlargement. It preserves the ink green, paper white, pale gold and film-edge roll identity. All verification used the full real 375 dataset, with the original 351 data also retained.

| Area | Actual UI observation |
|---|---|
| Scan-only | SR-0059 intake advances directly to scanning; native redo of the old incorrect route also selects scanning. The complete order was paid and delivered. |
| Regular development and scanning | SR-0060 C-41 passes development then scanning; its black-and-white no-scan roll goes from development to ready. Both were delivered. |
| Undo/redo history | Original history remains intact; new reversal records explicitly show undo/redo and the current stage. SR-0062 ends with a real pending redo. |
| Delivery | A per-roll delivery action is in the existing delivery dialog. The saved recipient HTML downloaded original bytes successfully. |
| Empty state | Three intake actions and two placeholder areas become one intake focus. |
| Desktop | Wider name rail, unboxed paper working surface and lighter side docket improve long-name reading and hierarchy. |
| Text enlargement | At 1440, 390 and 320, both root and computed-element methods measure exactly 2.0 for all measured visible text. Actual complete-form edits, undo/redo and save were performed. |
| Native browser zoom | Actual Chrome200, DPR2 and half CSS viewport, with full-form editing. Touch and keyboard actions are recorded. |
| Accessibility | Recorded desktop and active 320-width axe runs have zero violations. |

The 1440 heading changes from a viewport-clamped 1.5094× root-font response to exactly 2×. Full numeric measurements are in before-after-measured-summary.json; real paired screenshots remain in evidence.

## Full data and handoff

The final native contains **22 orders, 147 history entries, 7 drafts, 42 files, 135 undo entries and 1 redo entry**. The original 351 input's 13 orders, 83 history entries, four drafts and 28 original files remain exactly equal. The 375 input's 121 history entries, six drafts, draft bases, 38 complete file objects and original bytes, and 117-pointer undo prefix remain exact. SR-0059's stage and real balance payment are the intentional existing-order changes. DATA-EXCEPTIONS.md lists their complete values and the redo-pointer transition.

Both genuinely empty recipients exported zero before restoration. Recipient1 completed new useful work before recipient2's restoration. Both all-value comparisons and the final whole-browser/server cold comparison contain zero differences. Seven complete drafts were reopened and read back after the second restore.

## Native save

The export now invokes the native OS Save picker within the original user action, then writes the complete workspace to its chosen file. The full 159 main workflow, cold offline new work, both restores and final cold save completed.

Chrome152 received one bounded whole-browser/server cold offline verification with the complete main dataset. The actual native file has zero full-value differences from the main export, all original bytes preserved, and browser exit0. The original375 two exit133 failures remain unmodified under original-375-failures/. Current 152 screenshot protocol failure and Return-key Save-dialog timeout also remain in failures.log. Clicking the observed Save button completed that same pending save; the browser and export were not restarted.

## Existing installation update

The first reload observed the installation transition and retained the old app/style while the new worker installed. After activation, a real reload returned all five source files exactly equal to after and a complete native export with zero data differences. The first observation is preserved beside the successful comparison.

## Evidence and limits of the recorded result

This is implementation verification, with no replacement of the independent 375 score. Every original failure remains available. The source patch, actual operation steps, native files, complete text values, screenshots, geometry, OS Save-dialog screenshots, browser traces and exit records are retained.

Node syntax checks passed for the four JavaScript files. The repository check command exited0; its raw log also lists pre-existing broken links in other review snapshots. The report does not relabel that output.

All owned browser/server/Xvfb processes were closed, owned ports were empty, and the controller exited0 after EOF and drained output. Rebuildable test profiles/runtime data were removed. The after directory was renamed to the single frozen candidate, and no new large archive was generated after the disk-reclamation instruction.
