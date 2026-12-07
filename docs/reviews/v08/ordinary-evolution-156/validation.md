# Ordinary apps — authoritative validation 156

The final evidence uses the corrected actual-click and full expected-string checks. [final-authoritative-results.json](../../../../evidence/v08/ordinary-evolution-156/final-authoritative-results.json) names every included result. Full original inputs, first failures, raw downloads, and chronological driver input remain available.

## Corrected keyboard observations

Eight editor cases contain complete expected/actual strings for middle insertion, Undo, Redo, selection replacement, replacement Undo/Redo, and redo branching:

| Editors | Authoritative evidence |
| --- | --- |
| Stillwork body, full title, reply | The named Stillwork entries in keyboard-full-expected-comparisons.json, backed by the original full strings in keyboard-cases.json |
| MANRI notes and purpose | The named MANRI entries in keyboard-full-expected-comparisons.json |
| Book unfinished-cart notes, reservation notes, full catalogue description | book-authoritative-cart-keyboard.json, book-authoritative-record-keyboard.json, book-authoritative-catalogue-keyboard.json |

Every included full-string comparison is true. The three corrected Book cases also restore the exact original field after exercising a new redo branch. The catalogue case uses the original 625-character description.

The explicit Saved → first insertion checks cover warm Stillwork and MANRI, cold Stillwork and MANRI, warm Book cart, explicitly saved/reopened Book record and catalogue, and cold Book cart and record. The authoritative records contain the entire expected insertion and the before/typed/Undo/Redo strings. Each insertion occurs in the middle of the original field. The cold Stillwork insertion includes leading and trailing newlines; one Undo restores the whole original value. Six captured save/reload comparisons equal their complete expected strings.

The original151 nine failed Ctrl+Z observations are retained in originals/undo-observations.json. The implemented mechanisms are exercised across the affected warm and cold fields; the final summary does not reuse the old helper's Boolean success counts.

## Full native workload and preservation

All original imports use the apps' native file-picker and confirmation UI. The online and offline original exports are preserved under originals, including their full text and binary files.

| App | Original full workload | Final saved workload |
| --- | --- | --- |
| Stillwork | 4 documents, 2 conversations, 2 replies; 91-character title; 4,248-character body; original 230-character document draft and 118-character reply draft | Same records, full titles, IDs, all conversation fields, and original drafts; body 4,343 characters after two retained edits |
| Bookshop | 11 books, 2 reservations, unfinished cart with 2 items; 132-character title; 625-character description; 1,294-character reservation notes; 1,371-character cart notes | Same titles, IDs, reservations and other cart fields; description 674 characters, reservation notes 1,387, cart notes 1,483 |
| MANRI | 3 selected photo objects; 84-character purpose; 1,907-character notes | Same complete references and purpose; notes 2,007 characters after retained edits |

The complete original-to-final field comparison is [final-native-allfield-changes.json](../../../../evidence/v08/ordinary-evolution-156/final-native-allfield-changes.json). Its only changed paths are:

- Stillwork: the selected document body and two appended save-activity entries.
- Bookshop: the long book description, first reservation notes and updatedAt, and unfinished-cart notes.
- MANRI: notes, updatedAt, and savedAt.

Original full titles, names, identifiers, relationships, record order, and untouched text stay present. The full comparison records every string, with no reduced fixtures or normalized payloads.

The initial native re-export comparisons preserve the original online and offline workloads. Stillwork and Bookshop differ only in the export envelope's exportedAt; all workspace/data fields match. MANRI matches all fields. Actual original Book receipts reproduce 2,484 B and 594 B; the original offline edited first receipt reproduces 2,553 B.

## Final whole-browser-cold and fresh transfer

The final corrected cycle is recorded by replay/authoritative-cold-fresh.mjs, replay/authoritative-fresh-photo.mjs, and driver-input.jsonl.

1. Close both owned persistent browser contexts. Process observation records 12 owned Chromium processes before closure and 0 afterward.
2. Relaunch the working profile to about:blank. Set it offline before product navigation, observe navigator.onLine false, and use a separate uncached page request to record ERR_INTERNET_DISCONNECTED.
3. Open the three apps from their service-worker caches. Re-export complete Stillwork, clean Book, and MANRI native data. Stillwork and MANRI match their saved cold-edit baselines; Book matches its clean original151-derived warm replay.
4. In the cold Book app, type into cart and reservation notes using actual clicks and full expected insertion. Undo, Redo, save, and reload match. The real collect/visible Undo action returns the first reservation to pending.
5. Launch the separately warmed, pristine default-data profile to about:blank and set offline before navigation. Capture its initial native/default state. Import the final Stillwork and Book files through their native UI, then re-export all fields.
6. Decode the actual cold MANRI EML attachment and import that exact attached JSON through the fresh app's native UI. Re-export native JSON, TXT, and EML.

| Final transfer | Observed comparison |
| --- | --- |
| Stillwork workspace | 0 field differences; only envelope exportedAt changes |
| Bookshop data | 0 field differences; only envelope exportedAt changes |
| Book YB-0001 actual receipt | 2,646 B, complete bytes equal |
| Book YB-0002 actual receipt | 594 B, complete bytes equal |
| MANRI native JSON | 0 field differences |
| MANRI actual TXT | 4,175 B, complete bytes equal |
| MANRI complete actual EML | 11,112 B, complete bytes equal |
| EML JSON attachment | 3,460 B; decoded bytes equal the native JSON export |
| EML text body | Decoded bytes equal the actual TXT export |

The MIME reports preserve actual headers, attachment filename, full decoded JSON, and decoded text. The fresh import uses the decoded attachment from the real EML, not a separately invented fixture.

## Visual and interaction observations

There are 48 matched before and 48 after primary captures: Stillwork documents/conversation, Book desk/cart, and MANRI home/inquiry at 1440 × 960, 390 × 844, 320 × 568, and 390 × 480, each at normal text and true2×.

The true2× helper keeps the root at 16 px and zoom 1, doubles every rendered element's own computed font size and finite line height, and applies the same rule to newly mounted controls. The saved per-element measurements report 0 enlargement failures and 0 root overflow in the 48 after captures. Full manuscript titles and essential controls are not hidden by the harness. Newly mounted editor, record, menu, and handoff views have their own captures and font observations.

| Matched observation | Before | After |
| --- | ---: | ---: |
| Stillwork ordinary navigation row, desktop normal | 158 px | 76.7 px |
| Stillwork long-title navigation row, desktop normal | 267.1 px | 99.9 px |
| Stillwork body start, 390 × 480 true2× | y = 721.8 px | y = 396.8 px |
| Stillwork full-title height, 390 × 480 true2× | 604.8 px | 287.8 px |
| Book header height, 390 × 480 true2× | 206 px | 132.6 px |
| Book first record start, 390 × 480 true2× | y = 500.9 px | y = 282 px |
| Book first record height, 390 × 480 true2× | 1,136.4 px | 612.4 px |
| MANRI header height, 320 × 568 true2× | 215.4 px | 106.6 px |
| MANRI headline height, 320 × 568 true2× | 259.2 px | 120 px |

The implementation agent actually viewed the final contact sheets, normal mobile title/body view, mounted-dialog frames, cold image contact sheet, visible credits page, and final corrected cold Book/fresh MANRI captures. Root directly viewed and approved the selected A/B composition and the final three short-viewport frames.

Seven final rendered/axe reports have 0 findings/violations. Nine source JavaScript syntax checks exited 0. The repository check exited 0; its full log retains the 453 historical frozen-link notices.

Book full-title detail/return, mobile-to-desktop filter synchronization, MANRI menu/Escape focus, live selection/price updates, and Stillwork selected-work return are recorded separately.

Eight real cached JPEG responses were retained and decoded with their positive intrinsic dimensions. The cold page has 15 rendered image elements, each complete with positive width/height. The visible credits and original attribution files remain available offline.

## Invalid earlier conclusions and retained first failures

The following files remain unchanged as history and must not supply final success counts:

- keyboard-cases.json: the Book cart and reservation conclusions are invalid. Scheduled dialog autofocus stole focus after programmatic focus. Full-string reconstruction in keyboard-full-expected-comparisons.json exposes the unchanged target value.
- warm-book-record-saved-insertion.json and warm-book-catalogue-saved-insertion.json: the two earlier warm first-insertion conclusions are invalid. warm-first-insertion-full-expected.json records actualInsertion false. The corrected book-authoritative-* chain replaces both.
- Book edited/exported transfer files from before the book-authoritative replay are superseded; they retain unintended edits to another field caused by that focus race. Final Book claims use book-authoritative-* and authoritative-fresh-book* only.
- cold-photo-saved-insertion.json records the earlier handoff-close focus race. cold-final-photo-saved-insertion.json records the corrected actual-click insertion after focus restoration.
- paragraph-insertion.json and paragraph-insertion-fixed.json retain the first failed newline grouping attempts. paragraph-insertion-final.json and cold-final-still-saved-insertion.json record the corrected full-paragraph result. warm-final-still.json retains the failed restoration attempt; warm-still-ready.json restores the exact intended saved baseline.
- first-book-save-pointer-trace.json, first-book-focusout-source.js, and first-book-saved-state-inspection.* preserve the mousedown/focusout layout-shift Save failure.
- candidate-* audits and the initial empty-heading audit retain the first accessible-name and heading findings, alongside the corrected final reports.
- driver-errors.txt and driver-input.jsonl preserve selector errors, the failed early offline probe observation, and the final resume URL-variable typo before the successful fresh-photo step.

## Cleanup

The final browser close again observes 12 owned processes → 0. The Node driver exited 0. Replay sources were copied into evidence before removing the owned runtime and profiles (55,584,649 B). No owned ports remain. Shared preview port 19544 remains served by PID 3307356. Root disk use is 76%. See cleanup.json and browser-cleanup.json.
