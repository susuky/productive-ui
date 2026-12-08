# Ordinary refinement 309

Builder deliverable from the complete frozen 300 runtime and the original six input files. Review 306 remains sealed. This report records implementation and observed behavior; it assigns no new scores.

## Deliverable

- [Neutral reviewer entry](REVIEWER-START.md)
- [Raw screenshot and native-file gallery](GALLERY.html)
- [Complete source inventory](FREEZE.json)
- [Validation results](RESULTS.json)
- [Native Chrome and text enlargement methods](NATIVE-ZOOM-METHOD.md)
- [Failure register](FAILURES.md)
- [Resource closure](CLEANUP.md)

The complete source is under `source/276/docs` and `source/277/docs`. It contains 122 files: 22 existing files changed, one CSS file added, and no original file removed. Source files and the six original input files are read-only.

## Product changes

| Product | Change | Observed evidence |
|---|---|---|
| Stillwork | Rebuilt the workbench around customer identity, message hierarchy, saved replies, and the active reply draft. Document operations and linked documents share the conversation toolbar. Native multiline paste preserves the supplied Markdown line breaks. Standalone customer HTML contains complete document text, original images, and native original-download links. Full workspace JSON remains available. | The original 2-to-4-newline paste failure is retained. Native Ctrl+V, Undo, and Redo now preserve exact text. The new 442-character document survives image attachment, save, full export, and blank-profile restore exactly. A 320×568 touch flow linked a document, opened it, returned to its conversation, and undid the link. Two original customer documents and the new customer document were opened and their originals downloaded. |
| Borrowed | Reworked the ledger around tool outlines, tool codes, state, and the borrow/return timeline. Existing photo-free tools retain their own identifiers. Uploaded originals appear directly in the ledger, detail, and original viewer. Original-image upload is part of the existing new/edit tool form. At large text sizes, the complete detail uses a readable full-width surface; identity, contact, address, notes, and handoff history share one scroll. | Original ten-tool values remain exact. T10's complete contact and reservation draft remain exact. A new tool with an original SVG equipment reference was uploaded, lent, corrected, undone, reserved, returned, exported, and restored. The original file was downloaded natively before and after restore with equal bytes. |
| MANRI | Rebuilt the studio as a photography workspace with original photographs, customer intent, shoot context, complete inquiry text, and follow-up work. Two readable regions replace the narrow three-column layout; text enlargement collapses the workspace according to font-relative reading widths. The empty state uses the existing portfolio photographs and a single transfer entry. | The full original inquiries and follow-up drafts remain exact. Normal, both text enlargement modes, and native Chrome zoom were captured at all three viewport sizes. A new studio inquiry with original reference media, complete purpose and notes, a booked state, next date, and follow-up history survives complete transfer and restore. Original-size viewing and native original download were operated. |
| Morrow Press | The details dialog now saves the job in one confirmation. Saved changes expose an immediate Undo save action in the existing save-status area. Undo restores the previous complete job while retaining other jobs, artwork, and pending work. Narrow quote actions wrap within the available width. | One details submission changes the native full export immediately. Undo returns the entire workspace to the original values. The final implementation preserves the MP-1044 draft. A new 240-copy, two-sided A4 job with original SVG artwork, production notes, inks, trim, due date, and Ready state survives restore. |
| Frame | Customer details and notes open for direct checking. Saved field changes expose Undo and Redo through the existing inline notice. Customer HTML provides a real original-image download link. | Saved title correction, Undo, and Redo were operated; the Undo export matches the complete prior record. The original F-0108 draft remains exact. A new framed artwork, full notes, dimensions, material, Ready state, quote, and original image survive restore. Customer HTML and the actual-size original viewer both produced native downloads with equal bytes. |
| Bookshop | Undo updates the global announcement to the restored status as well as the record dialog. | The observed announcement is “YB-0001 已復原為待取”, and the dialog shows the restored pending state. The original books, reservations, unfinished new-book draft, and other draft structures remain exact. A new complete reservation for the photographed original book, including its original cover snapshot, receipt HTML, plain text, pickup information, contact, and notes survives restore. |

## Complete data and transfer results

The original inputs were imported into before and after runtimes. Their complete native exports match across all six products. Comparisons retain all fields and complete strings; only a top-level export timestamp is excluded when comparing separate export operations.

| Stage | Stillwork | Borrowed | Morrow | MANRI | Frame | Bookshop |
|---|---|---|---|---|---|---|
| Same original input, before/after native export | Equal | Equal | Equal | Equal | Equal | Equal |
| Whole-process cold offline export | Equal | Equal | Equal | Equal | Equal | Equal |
| First empty-profile full import and export | Equal | Equal | Equal | Equal | Equal | Equal |
| New complete business work and media | Complete | Complete | Complete | Complete | Complete | Complete |
| Final export restored in another empty profile | Equal | Equal | Equal | Equal | Equal | Equal |
| Updated final files restored in the final empty profile | Equal | Equal | Equal | Equal | Equal | Equal |

The detailed original/new-work audit contains **135 checks covering 959 scalar values** and **26 direct media byte comparisons**, all passing. These include complete original records, complete drafts, complete history objects, full new long text, business state, and original/new image or SVG content.

Borrowed's Undo restores the pre-commit form draft as part of the undo state. The new correction draft was explicitly abandoned with the existing 放棄 action before the final return. The earlier native file remains retained. The updated final native file is `075-borrowed-final-resolved-correction-draft`; a fresh `restore309-final` profile then restored all six final workspaces and exported them with zero value differences. The original `reserve:T10` draft is unchanged.

## Cold offline procedure

The owned Chrome process and all four owned servers were closed. Ports 26200–26204 were confirmed closed. The same profile was reopened with offline set before the first product navigation.

All six first navigations returned HTTP 200 from their Service Worker. All six unique uncached, no-store probes failed with Service Worker bypass and browser cache disabled. The observed original `navigator.onLine` value was **true** in all six cases and was retained unchanged. Native workspace exports after cold startup match the pre-close workspaces.

## Customer documents and originals

Five new customer-facing files were opened through their actual local file paths at 320×568: Stillwork document, Morrow quote, Frame quote, MANRI inquiry sheet, and Bookshop receipt. All complete expected text blocks are present. Seven original-download links in those files were clicked; every completed file matches its source bytes.

Original-size media viewers were also operated in the restored applications. Borrowed, Morrow, Frame, and MANRI native original downloads match their source files. Stillwork's original documents and original-image downloads were additionally checked earlier in this run.

## Viewports and enlargement

The gallery contains **348 raw screenshots**, including before/after comparisons, empty states, original data, new work, restored work, customer files, and retained failed attempts.

The common matrix covers 1440×1000, 390×844, and 320×568 in normal size, fixed-root text 200%, root-plus-text/spacing 200%, and native Chrome 200%. Stillwork has additional complete conversation-reading and document-reading matrices: 48 before/after states. Final Stillwork reading controls stay within the measured viewport in all 24 after states.

Borrowed and MANRI use the available reading width under enlarged text. The unchanged Bookshop layout retains a 162-CSS-pixel document width at a 160-CSS-pixel viewport in the 320-physical-pixel native-200% case; the raw measurements and screenshot are retained.

## Verification and retained failures

All seven changed application JavaScript files pass Node syntax checks. The repository link checker exits 1 on historical frozen documentation links. The 66 links under this candidate's copied source are the same inherited links present in frozen 300; there are zero new owned link errors.

The first failed outputs remain available. Material implementation failures caught during work include the original Stillwork paste expansion, the first MANRI narrow menu layout, and two stages of wiring Morrow's new Undo control. Corrected runs are separate. Early asynchronous UI observations, invalid initial text-spacing instrumentation, selector mistakes, and tool/process errors are recorded in the failure register and event log.

Unchanged original media-viewer behavior already observed in 306 is carried forward. This run repeats full native transfer, whole-process cold startup, genuine new work, and blank-profile restore for every changed product, and directly compares every original media payload.

## Reproduction files

The run used `controller.cjs`, `matrix.js`, `reading-matrix.js`, `text-scale.js`, `lifecycle.js`, `new-work-a.js`, `new-work-b.js`, `client-files.js`, `restored-ui.js`, and `validate-values.py` in this directory. Complete native events, completed file paths, screenshots, and outputs are in the sibling evidence directory named in the reviewer entry.

All owned Chrome/server resources are closed, and the persistent controller exited 0 with its complete output drained. See CLEANUP.md and the underlying receipt.
