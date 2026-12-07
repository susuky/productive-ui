# Builder 141 — validation and data preservation

This is the implementation validation for Stillwork refinement 48, Bookshop refinement 11 and Photography refinement 14. It creates no new review score. The independent 136 rubric, scores, gates, findings and evidence remain frozen.

## Result

The selected Stillwork A and Bookshop A compositions, staff add-book control and photography footer grouping are implemented in the frozen 16-file pack. All original long values were used at their full lengths. The final native exports contain the original IDs, relationships, ordering, drafts and timestamps together with the explicitly recorded native edits.

The final cold run opened the same persistent profile after the entire warm browser process tree had exited. Its constructor set offline=true, and its initial page was about:blank before the first product navigation. All three apps opened, retained their complete data, accepted a meaningful middle edit through native controls, supported Undo and Redo, saved and reloaded, and exported their full native data.

All 8 cached photography JPEGs were rendered and individually inspected in that cold browser: 7 gallery images and the homepage street image. The actual credits page, its complete text, source links and final entries were inspected. A final complete photography JSON export after image and credits navigation has no field differences from the saved cold edit.

## Changed-flow geometry

| Finding | Before | Selected result | Evidence |
| --- | --- | --- | --- |
| S1: desktop editor | Editor panel 628 px; document area 575 px; 267 px unused below | Panel 895 px; document area 842 px. The outline remains visible in the left column | ab-still-original-1440.png; ab-still-a-settled-1440.png; cold-still-desktop-normal.png; matching geometry JSON |
| B1: long illustrated book cover | Cover 637.23 px; card 926.81 px | Illustrated cover 240 px; card 529.58 px. Full title remains in the existing content heading and accessible button name | ab-book-a-long-1440.png and corresponding geometry; baseline/candidate book matrices |
| B2: staff add-book action | At 390×480, true 200% text, the original action occupied a 214 px tall region | Native add button is 130.016×60 px in the existing dialog heading. No added secondary row | baseline-manager-390-480-text200.png; candidate-manager-390-480-text200.png; keyboard focus evidence |
| P1: footer | Long Chinese service text and entries broke into poor fragments at 320×568, 200% text | Full entries wrap as complete controls; 個人品牌 remains one service unit | baseline-photo-320-568-text200.png; final-photo-320-568-text200.png; cold-photo-footer-text200.png |

The last P1 semantic grouping is included in the frozen photography index.html postimage: each existing service name has a footer-service span. The complete text remains 台南・人像／家庭／個人品牌. This is part of the 141 source pack used for integration.

Two rendered alternatives were retained for the editor and book shelf. Root inspected the desktop and aligned mobile images and selected Stillwork A and Bookshop A. The B alternative and its actual measurements remain in the evidence; no B desktop hybrid was applied.

## True 200% text and viewport coverage

Affected layouts were rendered at 1440×960, 390×844, 320×568 and 390×480 in normal text and true 200% text. Stillwork, book cards, book management and the photography footer each have screenshot, geometry and computed-font records. The final footer matrix was repeated in a fresh persistent browser after the last semantic grouping change.

The text helper first restores previously modified inline font and line-height values, then measures the native computed styles of every visible mounted element. It keeps the root at 16 px and zoom at 1. It doubles each measured font size and each finite pixel line-height; normal and auto values remain unchanged. It measures again after new menus/forms mount and after Save/Reload. This avoids compounding already enlarged values or using viewport zoom as a substitute.

The archived aggregate contains **201 computed-font reports, 26,027 element observations and 0 size/finite-line-height mismatches**. These counts include the retained design alternatives and reset observations; they are not a new product score. Full native and actual computed values remain in every *-fonts.json file and font-summary.json.

The 11 book cover controls were checked against their complete model titles. Their explicit accessible names are 查看《FULL TITLE》. Native keyboard focus, Tab/Shift+Tab and Enter were exercised for the staff action and customer cover/detail path.

## Native originals and comparisons

The original 136 fixtures remain at evidence/v08/ordinary-cold-136. Builder 141 imported those complete native files into the original baseline and clean successors through visible import controls. It used no localStorage/IndexedDB injection and no backend shortcuts.

| App | Original fixture | Final 141 native artifact |
| --- | --- | --- |
| Stillwork | still-original-workspace.json | cold-still-after-edit.json |
| Bookshop | book-full-original-with-draft.json | cold-book-after-edit.json |
| Photography | photo-original-draft.json; photo-original-inquiry.txt and .eml | cold-photo-after-images-and-credits.json; cold-photo-after-edit.txt and .eml |

The final bookstore export contains the original 10 books, 2 reservations and unsent reservation draft, plus the substantial third authored book added through the staff form. The original long book-1 description contains the recorded cold middle edit. Both receipts remain complete: cold-book-receipt-0001.txt (1,470 bytes) and cold-book-receipt-0002.txt (1,227 bytes).

All JSON objects were compared recursively, including all keys, complete strings, array lengths and order, IDs, timestamps, drafts and relationships. Each comparison retains both the complete field-level differences and the full raw UTF-8 diff. There is no field exclusion list and no normalization. comparison-index.json links all 30 complete-field comparisons and all 15 raw-byte comparisons; all 15 raw-byte comparisons were exact.

### Native format differences retained explicitly

- Stillwork and Bookshop generate a new top-level exportedAt for each export. Initial import/export, fresh-context roundtrip and cold-before-edit comparisons contain that one difference, retained in full.
- A Stillwork native document save changes the intended body and appends its normal activity entry. Both warm and cold edits retain the complete activity object and array-length difference.
- The native staff book creation adds the complete new book object, increases the books array length and nextBook, and changes exportedAt. The later cold edit changes only original book-1.description and exportedAt.
- A Photography save changes the intended notes, savedAt and updatedAt. Its unchanged JSON roundtrips are exact.
- The decoded EML evidence structure contains an artifact file path for each extracted part. Comparing two such structures produces two path differences because they point to different evidence files. Those differences remain recorded. The actual corresponding EML bytes were exact in the unchanged baseline and fresh-context comparisons.

### Photography actual EML path

The browser downloaded the actual .eml files. The standard email parser decoded their actual MIME parts; it retained all raw headers, the decoded recipient and subject, full body, full attachment content and attachment filename.

The actual decoded JSON attachment from candidate-photo-after-edit.eml was imported into a fresh blank persistent app using its native import control. Fresh JSON equals that entire attachment. The fresh TXT is byte-identical to the edited native TXT (3,562 bytes), and the entire fresh EML is byte-identical to the edited native EML (9,346 bytes).

The final cold .eml attachment equals the complete cold native JSON. The final cold TXT equals the actual decoded EML body byte for byte (3,741 bytes). All actual originals, decoded MIME parts and complete message structures remain in the evidence directory.

## Native edit and recovery sequence

Each app has complete before/after strings and its insertion offset in a native edit JSON artifact:

- Stillwork: candidate-still-native-middle-edit.json and cold-still-native-edit.json.
- Bookshop: candidate-book-native-middle-edit.json and cold-book-native-edit.json.
- Photography: candidate-photo-native-middle-edit.json and cold-photo-native-edit.json.

Middle positioning used native focus and keyboard navigation. Every recorded sequence verifies the complete text after insertion, exact Undo restoration, exact Redo restoration, then Save and Reload. The original long prose was never replaced by a short test marker.

Bookshop also followed the customer path from the full-title cover button into details, added an existing book to the reservation draft, then removed that addition through the visible cart control. The complete resulting native object differs from the prior state only in exportedAt. Both original reservations and receipts are preserved.

## Whole-browser cold run

The final warm browser had 9 owned Chromium process-tree members. The close proof records every member gone. The warm driver completed with exit 0 and its output was fully drained before the cold process began.

The cold launch evidence records initialURL=about:blank and offlineBeforeFirstNavigation=true. cold-bootstrap.json also records navigator.onLine=false and the previously closed warm process IDs still absent. The shared 19544 server stayed running; the browser's offline setting enforced the network loss.

The three before-edit cold exports match their warm counterparts fully, with the native export-time difference described above. Meaningful cold middle edits were then saved, reloaded and exported. Actual image records include the file URLs, natural dimensions, complete status, alt text, gallery captions and screenshot names. cold-actual-image-files-complete.json records 8 displayed images with no missing or unexpected URLs.

The first image inventory expected every cached image to be in the gallery. It found 7 and preserved the failed assertion. Inspection located the eighth in the homepage context; it was then rendered and captured through that native context. The final inventory preserves the original failed attempt and explicitly distinguishes 7 gallery images plus 1 homepage image.

## Retained failures and harness corrections

The raw operation trace, failures.jsonl, failure-classification.jsonl and failure-register.md retain incomplete attempts.

Product design iterations include the first B2 heading break 管理書/目, corrected to semantic 管理/書目, and the first P1 pass that still split 個人/品牌, corrected by the final service grouping. Initial B alternative outline controls measured 34 px and were enlarged to 44 px before the rendered alternative was reviewed.

Harness faults include early unaligned screenshots, a mobile-hidden Stillwork Transfer export recovered by native desktop resizing, inner textarea framing corrected through the actual element, managed-process quota rejection before any cold process existed, transport timeouts followed through the same job/process, and the 7-gallery assumption described above. The first credits-bottom image captured a blank viewport; it remains retained, with cold-photo-credits-last-entry-corrected.jpg recording the visible last entries after native element scrolling.

These records do not create new deductions or amend the frozen 136 review.

## Source checks and handoff

All 9 JavaScript files in the 16-file successor pack passed syntax checks. The maintained project check exited 0. Its output retains 453 historical link warnings and no matching warning in the 141 successor/review scopes.

manifest.json, source-16.patch and exact preimages/postimages preserve all 16 files, including 10 changed and 6 identical files. Original sourceBefore values matched the preimages when frozen. No canonical files were changed by this builder.

See evidence-index.md for the complete artifact inventory, replay/README.md for the as-used and replay helpers, and completion.md for observed browser/process shutdown and cleanup. Runtime profiles are disposable; native originals, raw differences, screenshots, source pack and operation records are retained.
