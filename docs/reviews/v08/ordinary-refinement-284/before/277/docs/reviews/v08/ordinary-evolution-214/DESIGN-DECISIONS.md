# Ordinary product evolution 214 — design decisions

## Input and working contract

The starting source is `ec23cf7b4126dff07c93cacd9d7167ef501e0c45`: Stillwork 54, Bookshop 17, MANRI 21, Morrow Press 4, and Frame 207/refinement 2. The independent [211 Phase 1 seal](../ordinary-cold-211/phase1-sealed.md) is preserved. This archive contains the builder's selected implementation, real alternatives, and operating evidence for the next independent review.

Every matched comparison uses the complete original 211 native exports. Authored records, pending drafts, field values, record order, original artwork, file names, dimensions, media metadata, and native formats remain in those input files. The original inputs are under `evidence/v08/ordinary-evolution-214/native/*-input.json`; full import/export differences are retained alongside them. Operational tests add and save their own explicitly recorded edits. Those exports remain separate from the original matched inputs.

The selected runtime is `.artifacts/ordinary-evolution-214/after`. The frozen baseline is `before`, and the second implemented composition is `alternative-b`. Both alternatives run the actual applications and import the full native data.

## Composition decisions

| Product | Selected composition | Other composition rendered | Reason for selection |
| --- | --- | --- | --- |
| Stillwork | A: a stable document list beside the reading page; a message sheet with contact fields beside the subject and message on desktop | B: a horizontal document strip with the outline on the right; a narrow, single-column first-conversation sheet | The vertical library keeps document identities and selection stable as the collection grows. The first-message layout gives the writing area a clear boundary and keeps the sender fields visible beside the message. |
| Bookshop | A: addressable catalogue management with two compact columns of book rows | B: three columns of larger cover cards | Management benefits from seeing all nine complete book records and their edit actions together. The cover-card composition uses substantially more height for the same inventory. The customer-facing book shelf keeps its existing visual character. |
| MANRI | A: a follow-up queue beside the selected inquiry; a dedicated detail page with a clear Back action at compact widths | B: a contact sheet of inquiries above the follow-up form and complete customer brief | The queue keeps names, status, and follow-up dates aligned while the selected brief stays readable. At 320 px, the follow-up controls lead the page, followed by the entire original inquiry and all references. |
| Morrow Press | B: integrate the artwork thumbnail into the job heading below 900 px, with the working fields directly beneath it | A: a separate compact artwork band above the form | The selected composition makes quantity, due date, and production state reachable at actual Chrome 200% while keeping the print job visually identifiable. The desktop artwork remains a substantial part of the composition. |
| Frame | A: a compact horizontal artwork row, a resting two-line title, and width/height beside each other | B: artwork beside a narrower, single-column dimension and material area | The selected layout gives both dimensions enough width and places them above the first-screen boundary. Focusing the title expands the complete original value for editing. |

Early screenshots also retain the observed layout failures: legacy `!important` rules defeated the first Stillwork empty-state grid, and the first horizontal-strip prototype overlapped the editor. Corrected, fully rendered alternatives are saved with `corrected` names. Selection uses those corrected compositions.

## Product changes

### Stillwork

The first conversation now has a defined writing sheet. Its message field occupies the space provided by the layout. The existing subject, body, name, email, and Save workflow remains the actual first-use form; the first conversation was created, saved, reloaded, and exported through it.

Documents expose Read/Edit directly. Reading applies the existing Markdown renderer with stronger heading hierarchy and aligns the reading column with its attachments. The two original attachments form a compact row on a 320 px screen. Each attachment opens a full original-image dialog with file identity, dimensions, format, byte size, fit/actual-size controls, direct original download, and the existing remove/Undo path. Removing an attachment and Undo restored the complete attachment objects; Save correctly became disabled when the saved state was restored.

The root font rule now permits genuine text enlargement. The changed script and stylesheet use versioned asset URLs, and the offline manifest contains the same URLs.

### Bookshop

Catalogue management is a stable `#books` route, with browser Back/Forward behavior. Book detail provides a direct original-cover download and an edit action in its existing footer. Reservation detail provides the full original cover associated with that reservation.

Collection feedback and Undo share the existing queue context area. They no longer add a separate banner above the working list. The complete status announcement remains available to assistive technology.

The management route has its own feedback element. Modal validation targets the active dialog. Edit controls include the complete book identity in their accessible names, and a successful save returns keyboard focus to the corresponding book in the management list. The native malformed-title case is included in the replay because it exposed a duplicated feedback ID in the initial route implementation.

The portable distribution retains all 13 original archive entries, including fonts, licences, catalogues, and attribution. It is tested through an actual `file://` page with a new browser profile.

### MANRI

The original working brief describes a first-time photography customer choosing a visual direction and preparing an inquiry. That customer experience remains intact. The existing footer's owner/settings area now leads to the studio workspace, and workspace settings remain available there.

The photographer can collect the current draft or import an existing single-inquiry JSON file. Each queue item stores the complete original inquiry and references, along with status, next follow-up date, notes, creation/update times, and an explicit save history. Unsaved follow-up edits persist separately. Search and status filters operate on the queue; the stored inquiry ordering is retained.

The owner export contains the entire queue, all embedded original inquiries and images, history, drafts, and selected item. Importing an existing single inquiry appends it without changing previous items or the customer draft. Importing an owner workspace restores that workspace through an explicit native confirmation.

Saving a status that moves outside the current filter keeps the selected inquiry visible. Reopening a selected booked or closed inquiry restores an appropriate filter and retains selection. The replay also causes a real local-storage write failure, exports the retained pending text, restores storage, retries Save, and reloads the result.

### Morrow Press

The compact breakpoint includes the 720 CSS px viewport produced by Chrome 200%. Quantity and due date are side by side in that working range. The three quantity comparisons fit in their dialog; the third option was selected, saved, and reloaded through native controls.

The original SVG is downloadable directly from the artwork dialog. The downloaded source is the stored SVG string, retaining its original content and placeholders.

The native phrase-Undo deduction was reproduced. The first dirty-state update rebuilt the job list and status text, splitting the first typed character from the rest of the phrase. Pending markers now retain their nodes, and the save-status message uses attribute updates. The same real keyboard sequence then passed phrase, multiline, and selection replacement Undo/Redo, a new edit after Undo, and Save/Reload.

### Frame

A resting title occupies exactly two line boxes; its complete text remains in the native textarea and expands on focus. At 320 px, the tested mixed-language title expands to its full 112 px scroll height. The artwork becomes a compact horizontal row, retaining the original viewer and filename. Width and height remain beside each other. All records, customer fields, original images, pending edits, and existing native import/export functions remain in use.

## References operated

[Oil UI Minutes brief](https://ui.oiloil.org/en/works/minutes/) and [live example](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html): opened a note source, used its linked source/audio context, completed an action, switched meeting context, and returned to the previous task. This informed the stable library/reading relationship and the continuity between selected content and its source.

[Oil UI Vesper brief](https://ui.oiloil.org/en/works/vesper/) and [live example](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html): filtered payment-failed customers, opened an invoice detail, closed it, and used the command palette's customer filter. This informed aligned queue state/dates and a selected detail that stays connected to its list.

The operation screenshots are retained under `evidence/v08/ordinary-evolution-214/screens/oil-*`. Existing product image and font attribution remains in each application's source and portable package.

## Measurement and evidence

Actual Chrome zoom uses `chrome.tabs.setZoom(2)`, producing a 720 × 450 CSS px viewport and DPR 2 in a 1440 × 900 browser surface. The 320 px comparisons use the same complete records and a 320 × 740 viewport. Text enlargement uses the repository's constructed-stylesheet helper, including its root-inclusive and fixed-root modes, and retains every application report.

First-screen interaction claims use the final per-control `measureWorkspace` reports, including their 5 × 5 pointer samples. Early exploratory geometry lists remain in the archive; those lists also include coordinates for descendants of closed details elements. The final control reports are the operating evidence for reachability.

The native workflow uses the existing product export/import controls. Complete recursive JSON differences include object key order, array order, every value, drafts, and embedded media. Export timestamps remain visible in the difference reports. Original downloads are compared directly as bytes against their original native input content.

The full raw event stream, native files, screenshots, and failed attempts remain in `evidence/v08/ordinary-evolution-214`. Final handoff and source manifests identify the selected files and the completed verification matrix.
