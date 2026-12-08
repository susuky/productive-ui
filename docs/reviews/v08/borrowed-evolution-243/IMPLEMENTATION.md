# 243 implementation decisions

The original V4 identity is preserved: warm paper, dark green selected/detail regions, clipped 借 mark, a compact aligned ledger and direct row actions. This is a scoped continuation of the original product.

## Candidate V1

- Existing loan correction is an action beside the current borrower heading. The form edits the existing loan object in place. It retains ID fields, start date, tool identity, history and queue. Its due-date field allows the existing overdue date to remain unchanged during another correction.
- Each reservation has an edit icon beside its existing cancel action. The form saves to that reservation's native ID, preserving queue index and created date. Its draft key includes that reservation ID, so corrections to two reservations can remain unfinished independently.
- The phone detail closes before its form opens. The form has a back control in its existing heading. Back, Escape, discard and save reconstruct the current detail and resolve the invoking control by the tool/action/reservation identity.
- Concise feedback and Undo share the search row. The active phone detail can show the same recovery action in its existing status area. The standalone full-width notice row is removed.
- The existing native editing elements and conditional status updates remain stable during typing. Local storage, service worker, JSON format and native import/export retain their existing roles.

## Compared alternatives

Keeping the old stacked dialogs would retain two modal layers and the wrong generic focus target. A single form transition preserves the tool context and supplies an explicit return path.

A dedicated success row would consume the same scarce vertical space found in 240. The candidate instead uses existing status and search areas. Its actual desktop/phone geometry, text-enlargement behavior and recovery reachability are measured in the browser runner.

## Source and ordinary inputs

baseline/ is copied directly from sealed 240 source/v4/. candidate-v1/ contains the four changed product files. Both use the same original fixture.json, brand assets and INPUTS.json. CORRECTION-INPUTS.json adds the specific ordinary correction values and adjacent unfinished correction.

The original fixture has tool IDs and reservation IDs but no separate loan IDs. A supplementary native-file import adds one existing loan ID, then exercises a direct correction and compares the exported native record. This scenario is labeled separately from the unchanged original fixture.

## Verification status

The mechanical bootstrap verified all four baseline source files against the sealed V4 bytes. Node syntax checks for candidate-v1 app.js and sw.js passed. Browser results will be reported from raw artifacts; this note assigns no product score.
