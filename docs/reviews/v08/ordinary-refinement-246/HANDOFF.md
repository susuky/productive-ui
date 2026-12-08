# Ordinary refinement 246 — integration handoff

The candidate resolves the concrete finding groups in sealed review 242. It is ready for root integration from the explicit overlay. The sealed scores remain unchanged.

## Exact integration inputs

- Source map: evidence/v08/ordinary-refinement-246/source-overlay.json.
- Final text sources: evidence/v08/ordinary-refinement-246/source-after/docs/.
- [Apply-ready text patch](source.patch). The original generated patch remains in evidence/v08/ordinary-refinement-246/source-overlay.patch.
- Original changed text sources and original portable package: evidence/v08/ordinary-refinement-246/source-before/.
- Candidate portable package: evidence/v08/ordinary-refinement-246/portable/bookshop-refinement-18-offline.zip.

The map names **16 text files and one portable ZIP**. Copy only those mapped files. The .artifacts/ordinary-refinement-246/candidate/docs tree was an isolated runtime, not an instruction to copy its entire contents. The final candidate is v5; v1–v4 archives and their first screenshots remain in evidence.

No canonical demo, Git state, actual-app source, backend, environment configuration, database, sealed scorecard, or other worker was changed by this builder.

## Changes and observed results

| Product | Findings addressed | Final behavior |
|---|---|---|
| Stillwork | S1–S4 | The document list uses its content height, leaving the remaining desktop sidebar for the outline. Markdown H1–H6 retain their authored levels and outline indentation. Saved replies expose their existing activity times. Outline opens directly from the existing mobile toolbar into a full-width menu. At 320 and 390 pixels, normal text keeps the six controls on one row; enlarged text wraps the toolbar without clipping controls. |
| 頁邊 | B1–B2 | The detail-cover wrapper carries its own flex width. On mobile, the metadata block uses its content height. The same river-cover detail measures **5 → 192 px** wide on desktop. At 390 and 320 pixels, the metadata block is **144 → 30.72 px** high, moving the cover upward **113.28 px**. |
| MANRI | P1–P2 | The existing attributed family-kitchen image leads the hero and portfolio. All original images and entries remain. A plain inquiry leads with **開啟郵件程式** and focuses it. An inquiry with uploaded originals leads with the complete EML so its attachments travel together. Both branches retain the other handoff action. |
| Morrow Press | M1–M3 | Desktop specifications receive a wider working column. Opening Price breakdown exposes its complete four-line breakdown. On narrow layouts, the live estimate and Save job share the existing sticky commitment area. Native jobs, artwork, notes, quantities, prices and pending changes round-trip intact. |
| 留白 Frame Studio | F1–F2 | The original filename is a quiet part of the existing photo action, with the complete name available in its title. The workload heading reads **未取件作品**, matching the active-count meaning. Original media, material choices, pricing, saved notes and pending notes remain intact. |

## Validation

Read evidence/v08/ordinary-refinement-246/validation-summary.json for the exact selected result per case.

| Product / scope | Completed cases | Checks |
|---|---:|---:|
| Stillwork, before/after at all three widths | 6 | 162 |
| Bookshop, before/after plus extracted portable package | 7 | 175 |
| MANRI full native client/owner workflows and plain handoff | 12 | 297 |
| Morrow full native jobs | 6 | 126 |
| Frame full native cases | 6 | 165 |
| **Total** | **37 / 37** | **925** |

- Viewports: **1440×960, 390×844, 320×568**.
- **74 text-enlargement trials**: exact 2× text with the root included and excluded.
- **50 audited states**, zero recorded WCAG A/AA axe findings.
- Zero recorded page errors in the selected cases.
- Nine changed JavaScript files pass node --check.
- Native input/output JSON, original image downloads, EML files, receipts, screenshots and geometry are preserved with each case.
- Bookshop's extracted ZIP completed native import/export, original-cover download, draft reload, offline recovery and reservation completion at 390×844.
- Its 13-entry portable package retains the 11 untouched original entries and replaces only evolution.css and sw.js.

### Effective result selection

native-run-1 contains the first 24 complete-native attempts. Use native-run-2 for Morrow before/after at 1440 and 390 and Frame after at 320. Use native-run-6 for Stillwork after at 390 and 320. Other native-run-1 cases remain the final result. book-native-run-1 and plain-handoff-run-1 completed on their first run.

artifact-map.json lists the matched images, native inputs, exact drivers, package and final results. visual-review.md records the images personally inspected and the changes caused by that inspection.

## Preserved failures and corrections

1. The first native run stopped in four Morrow cases because its text test assumed one fixed wheel motion would leave the focused field visible. The corrected driver records actual directional wheel steps until the field is reachable. Both frozen baseline and candidate completed that same sequence. Product source v1 did not change for this correction.
2. The first Frame 320 export attempted the list's data control from the selected detail view. The corrected driver follows the visible Back action before opening data. The full original input, originals, records, drafts and final note then passed.
3. Manual inspection found a real Stillwork toolbar problem that aggregate page-width checks missed. The initial 320 candidate overlapped Back and Reply; early fixes left the overflow control on a separate normal-size row. The 390 images also exposed clipping at 2× text. The final mobile CSS keeps the normal toolbar on one row and lets enlarged text wrap without shrinking the header. native-run-6 verifies live hit targets for every toolbar control at both 2× methods and verifies the normal single row. All earlier screenshots and candidate versions remain.
4. Setup-time source-locator and exact-text mismatches were corrected within the isolated work area. They did not write canonical source. The original tool records remain attached to task 79ace6ee98974c678762269512e7eae4.

## Inputs and practical limits

The frozen source baseline is .artifacts/ordinary-cold-242/source/docs. The complete native workflows continue the original 238 fixtures, including the full 24-station Stillwork manuscript, all unrelated records and drafts, and original media. Bookshop uses the complete native input supplied to ordinary review 224. The original authored 242 inputs and SVGs are also archived under evidence/v08/ordinary-refinement-246/inputs-242/.

The mail handoff test observed the actual complete mailto recipient, subject and body produced by clicking the primary action. EML native attachments and original image bytes were exercised separately. No email was sent.

Text enlargement changes computed text sizes through the existing test helper and records the resulting sizes, native appearances, reachability and geometry. The saved screenshots identify that method.

Reply times come from existing reply activity records; the implementation adds no new timestamp schema and invents no historical times.

Root owns the canonical integration and the repository-wide python3 scripts/check.py release gate after applying the overlay. This builder's acceptance evidence concerns the isolated candidate above.

## Cleanup

cleanup-final.json records that all owned browsers, contexts and static servers closed. No listener remains in ports **25030–25049**, and no long-running refinement-246 process remains. Disk usage was **65.58%**. Port 19544 / PID 3307356 and tasks 176/177 were untouched.

Durable task: 79ace6ee98974c678762269512e7eae4. The original native worker e5180bf0de6d415e93da3028424494fc ended with its retained first failures; all successor runs are complete.
