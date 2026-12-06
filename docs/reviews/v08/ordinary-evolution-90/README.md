# Evolution 90 — implementation and evidence

Stillwork 42, Margin 5 and Manri 8 implement all 17 concrete deductions from the sealed Review 88. The three new source directories are frozen for a fresh independent review. The original 41/4/7 products, Review 88 scores, rubric, raw inputs and evidence remain unchanged.

The strongest measured changes are the repaired Stillwork document menu, a 69 px active conversation header on the short phone, reservation actions at the beginning of the bookshop record, and a photography handoff that keeps the recipient beside the actual downloadable email.

| Product | Frozen baseline | New frozen product | Files |
|---|---|---|---:|
| Stillwork | refinement-41/demo | [refinement-42/demo](../../../studies/stillwork/refinement-42/demo/) | 4 |
| Margin / 頁邊 | refinement-4 | [refinement-5](../../../studies/plain-brief-bookshop/refinement-5/) | 4 |
| Manri / 慢日 | refinement-7 | [refinement-8](../../../studies/plain-brief-photography/refinement-8/) | 6 |

The package contains [all 14 source mappings](changed-files.json), the [complete patch](implementation.patch), [complete public preimages](../../../../evidence/v08/ordinary-evolution-90/full-preimages/) and [canonical integration instructions](canonical-integration.md). Root owns canonical integration and the next review. This report assigns no replacement scores.

## What changed

### Stillwork: the work object leads

The selected normal composition is Folio: a dark green top navigation, a centered paper surface, a serif subject and a quieter contact area. The subject leads the visible writing task. Phone width makes the same work object full width and removes the global navigation while an existing conversation is active.

A genuinely different Rail composition was also rendered at normal desktop and phone sizes. It uses a vertical workspace rail, a green document heading and a different arrangement of contact fields and message. The [composition decision](composition-decision.md) preserves both directions, the initial flawed renders and the selected final renders. The change affects the everyday normal UI as well as enlarged text.

| Finding | Implemented behavior | Concrete evidence |
|---|---|---|
| SW-01 — document menu clipped left | The open panel is bounded by the viewport, wraps long action names and scrolls within its available height. Formatting remains a row of six 44 px controls. | At 320 × 568 with 2× text, the outer panel moves from x = −44, width 352 to x = 12, width 296. The seven previously clipped controls fit. [Before](../../../../evidence/v08/ordinary-evolution-90/before/sw-document-menu-320x568-2x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/verified/sw-document-menu-320x568-2x.jpg) |
| SW-02 — short screen consumed by header | An active phone conversation uses Back, Reply and its existing action menu in a compact toolbar; status and contact information sit with the content. | At 390 × 480 with 2× text, navigation plus toolbar falls from 263.27 px to 69 px. The visible content region grows from 216.73 to 411 px. [Before](../../../../evidence/v08/ordinary-evolution-90/before/sw-conversation-390x480-2x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/matrix/sw-conversation-390x480-2x.jpg) |
| SW-03 — remote workspace backup | Backup is visible in the desktop top navigation; phone keeps the existing compact menu control. | The desktop entry moves from y = 898 to y = 12 and remains 44 px high. [Before](../../../../evidence/v08/ordinary-evolution-90/before/sw-backup-1440x960-1x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/matrix/sw-backup-1440x960-1x.jpg) |
| SW-04 — linked conversation return buried | A linked document exposes Conversation on desktop and Reply on phone beside the active document actions. | The phone action actually returns to the original linked conversation. [Native phone operations](../../../../evidence/v08/ordinary-evolution-90/sw-native-phone-undo-redo.json) |
| SW-05 — no visible Redo | Undo and Redo are both visible editor controls with the existing native history and enabled states. | Real middle insertion, Undo and Redo recover exact original and edited values. The phone menu was also operated at 320 px with 2× text. [Visible Redo](../../../../evidence/v08/ordinary-evolution-90/sw-native-menu-redo-visible-320-2x.jpg) · [Results](../../../../evidence/v08/ordinary-evolution-90/sw-native-phone-undo-redo.json) |
| SW-06 — duplicate contact dialog | The full name and email appear directly in conversation metadata; the email is an actionable mail link. The duplicate information dialog is removed. | Both complete original contact fields remain readable with the conversation. [Normal phone conversation](../../../../evidence/v08/ordinary-evolution-90/matrix/sw-conversation-390x844-1x.jpg) |
| SW-07 — austere first view | The normal workspace now gives the writing object a clear material, type hierarchy and color relationship. Folio was selected after rendering both designs. | [Final desktop](../../../../evidence/v08/ordinary-evolution-90/stillwork-final-empty-desktop.jpg) · [Final phone](../../../../evidence/v08/ordinary-evolution-90/stillwork-final-empty-phone.jpg) · [Both compositions](composition-decision.md) |

To reproduce the repaired menu: import the preserved workspace through Backup, select Documents, open the saved note and open Document actions. A restored phone document can already be open; Back returns to the list before selecting that same note. The test applies 2× text after entering the state and measures the panel and each painted control. The decisive original action rectangle, x = −37 and width 338, remains in the baseline evidence.

### Margin: pending, completed and editable records are clear

The bookshop uses 待預留 for the current basket and 已預留 for completed reservations. Completion reaches the actual books after a compact identity and pickup summary. Editing and downloading a record are available beside its opening metadata.

| Finding | Implemented behavior | Concrete evidence |
|---|---|---|
| BK-01 — ambiguous basket/history | Pending selections and saved reservations use direct state labels. | [Normal phone shelf](../../../../evidence/v08/ordinary-evolution-90/matrix/book-shelf-390x844-1x.jpg) |
| BK-02 — repeated completion heading | The redundant completion icon, explanation and repeated greeting stack are removed. Code, customer and pickup information remain. | At 390 × 844 normal text, the first reserved book moves from y = 408.5 to 223.75. The receipt identity block falls from 193.36 to 33.61 px. [Before](../../../../evidence/v08/ordinary-evolution-90/completion/before-390x844-1x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/completion/after-390x844-1x.jpg) |
| BK-03 — 166 px edit heading | The edit task is named 修改預留 inside the existing dialog. | At 320 × 568 with 2× text, the heading falls from 166.59 to 89.80 px. [Before](../../../../evidence/v08/ordinary-evolution-90/before/book-edit-320x568-2x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/final/book-edit-320x568-2x.jpg) |
| BK-04 — actions after 1,892 px of content | 修改 and 下載 share the opening record toolbar with its code and state. Full accessible action names remain. | At 390 × 844 normal text, both actions move from y = 1,892.45 to y = 90. [Before](../../../../evidence/v08/ordinary-evolution-90/before/book-record-390x844-1x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/final/book-record-390x844-1x.jpg) |
| BK-05 — small touch controls | The measured navigation, history, quantity, customer and dialog action targets are enlarged. | 逛書 is 44 × 44 px, 已預留 is 55.02 × 44 px, and the two record actions are 44 × 44 px. [Control measurements](../../../../evidence/v08/ordinary-evolution-90/decisive-metrics.json) |

Every matched completion state was produced through native reservation creation from an empty profile, with the complete original books, customer, pickup date and note. All 16 before/after completion states also downloaded an actual full reservation TXT file.

### Manri: save, read and hand off the complete inquiry

Save and email handoff now share the form's existing completion actions. The full bilingual brief grows in its native textarea, so reading does not depend on a narrow inner scroll area. Transfer stays in the header; reference removal has a larger target.

| Finding | Implemented behavior | Concrete evidence |
|---|---|---|
| PH-01 — save and delivery disconnected | 儲存 and 寄送詢問 sit together at the form's end. Save retains its full accessible name. | In the recorded phone state, both actions share y = 408.08 at normal text and y = 214 at 2× after native scrolling. [Measurements](../../../../evidence/v08/ordinary-evolution-90/additional-decisive-metrics.json) |
| PH-02 — small photo removal | Each reference-photo removal button is 44 × 44 px. | Both selected-reference controls measured exactly 44 × 44 px. [Measurements](../../../../evidence/v08/ordinary-evolution-90/decisive-metrics.json) |
| PH-03 — long bilingual brief confined to inner scrolling | The native textarea grows with the complete content and retains middle editing and native history. | The complete 1,813-unit final brief survives middle edit, Undo, Redo, save, reload, native export and transfer. [Native results](../../../../evidence/v08/ordinary-evolution-90/native-results.json) |
| PH-04 — draft transfer consumes header space | Transfer is a compact accessible control within the existing inquiry header. Its open panel is bounded by the viewport. | [Short phone, 2×](../../../../evidence/v08/ordinary-evolution-90/matrix/photo-transfer-390x480-2x.jpg) |
| PH-05 — recipient far from real download | Recipient and the primary EML download are adjacent. The mailto option follows them. | At 390 × 480 with 2× text, download moves from y = 514.27 to y = 247.61 and ends at y = 322.61; recipient ends at y = 231.61. [Before](../../../../evidence/v08/ordinary-evolution-90/before/photo-handoff-390x480-2x.jpg) · [After](../../../../evidence/v08/ordinary-evolution-90/matrix/photo-handoff-390x480-2x.jpg) |

The real downloaded EML contains the complete UTF-8 inquiry and a complete JSON attachment. TXT download is also available beside the existing copy action. Photos, reference IDs and credits remain the originals.

## Matched states and enlargement

The [matched-state index](matched-states.md) links 72 baseline/candidate pairs, plus eight native completion pairs. All use the same complete Review 88 authored records. Normal comparisons normalize the root to 16 px and zoom to 1. The original Review 88 screenshots and scores retain their original measurements.

The final candidate matrix covers 18 states at 1440 × 960, 390 × 844, 320 × 568 and 390 × 480, at normal and 2× text: **144 states**. Its **72 doubled states measured 20,492 nonroot Elements**. Each state starts with fresh navigation. The helper first captures every Element's original computed font-size and numeric line-height, then applies exactly twice those values once. Input, select, textarea and SVG Elements are included.

Font-size mismatches: **0**. Numeric line-height mismatches: **0**. Native appearance changes: **0**. Field-sizing changes: **0**. The helper never assigns min-width. There are 52 natural computed min-width changes where relative units respond to the doubled font; the original and resulting values are preserved.

The final matrix has **no unresolved required control or overflow failures**. Open panels are measured separately from document width. Every enabled required menu/dialog control is brought into view through native scrolling, measured against the visible viewport and trial-clicked. Painted visibility is used for closed native details; unpainted descendants with browser-reported ghost rectangles remain in the initial raw evidence.

- [Final matrix summary](../../../../evidence/v08/ordinary-evolution-90/matrix-summary.json)
- [Final per-state results](../../../../evidence/v08/ordinary-evolution-90/matrix-final.json)
- [Baseline matched results](../../../../evidence/v08/ordinary-evolution-90/baseline-matched-results.json)
- [Native completion results](../../../../evidence/v08/ordinary-evolution-90/completion-matched-results.json)
- [Exact decisive geometry](../../../../evidence/v08/ordinary-evolution-90/decisive-metrics.json)
- [Additional geometry and full text lengths](../../../../evidence/v08/ordinary-evolution-90/additional-decisive-metrics.json)

## Complete native content and output

The new workflow starts from an empty profile and creates the original objects through the UI. Its **56 native checks pass**. Middle insertion, native Undo/Redo, explicit save and reload are recorded for the Stillwork document and reply, book description and reservation note, and Manri brief. Stillwork's visible phone Undo/Redo and linked return have an additional operation record.

Final retained text lengths, measured by JavaScript string length, are: conversation 1,354; linked document 2,310; reply 784; reservation note 1,310; book description 950; photography brief 1,813. The complete originals and middle-edit values are retained, including the final native suffixes. Long titles are preserved in full.

| Product | Complete authored input | Actual native output |
|---|---|---|
| Stillwork | [Authored text](../../../../evidence/v08/ordinary-evolution-90/authored-stillwork-inputs.json) | [Reply TXT](../../../../evidence/v08/ordinary-evolution-90/stillwork-reply-native.txt) · [Workspace JSON](../../../../evidence/v08/ordinary-evolution-90/stillwork-workspace-after-menu.json) · [Notes JSON](../../../../evidence/v08/ordinary-evolution-90/stillwork-notes-from-enlarged-menu.json) |
| Margin | [Authored text](../../../../evidence/v08/ordinary-evolution-90/authored-bookshop-inputs.json) | [Reservation TXT](../../../../evidence/v08/ordinary-evolution-90/bookshop-reservation-native.txt) · [Entire database JSON](../../../../evidence/v08/ordinary-evolution-90/bookshop-all-native.json) |
| Manri | [Authored text](../../../../evidence/v08/ordinary-evolution-90/authored-photography-inputs.json) | [Draft JSON](../../../../evidence/v08/ordinary-evolution-90/photography-draft-native.json) · [Inquiry TXT](../../../../evidence/v08/ordinary-evolution-90/photography-inquiry-native.txt) · [Email EML](../../../../evidence/v08/ordinary-evolution-90/photography-handoff-native.eml) |

The Stillwork note and conversation retain their original IDs and link. All nine book objects, IDs and the original reservation relationship match. Manri's 12 content fields and ordered photo references match. Full output comparisons appear in [native-results.json](../../../../evidence/v08/ordinary-evolution-90/native-results.json).

## Fresh transfer and whole-browser cold offline

The native downloads above are imported through each application's UI into a new persistent context. The transfer run records **46 passing checks** across fresh import and cold offline recovery.

The original browser processes 219198 and 239042 are closed, leaving no owned browser process at 16:39:35.875 UTC. A new browser process 239211 starts at about:blank; offline is enabled before the first product navigation at 16:39:35.942 UTC. Complete records are then opened and downloaded again through the native interfaces.

Stillwork preserves tickets, notes, note drafts, note order, selected note and activity. The complete book database matches. Manri preserves all content fields and ordered references; its normal native save timestamp may update. Fourteen product image instances, eight unique original photos and eight credit thumbnails retain the same URLs, alternative text and natural dimensions and all load successfully. The complete credits text matches online and offline.

- [Transfer and cold-offline results](../../../../evidence/v08/ordinary-evolution-90/transfer-results.json)
- [Whole-browser close](../../../../evidence/v08/ordinary-evolution-90/whole-browser-close.json)
- [Offline before first navigation](../../../../evidence/v08/ordinary-evolution-90/offline-before-first-navigation.json)
- [Offline network observation](../../../../evidence/v08/ordinary-evolution-90/offline-network-observation.json)

## Retained failures and decisions

The initial Folio render had inherited grid placement and low-contrast backup text; both failed renders remain in the composition evidence. A compact phone header overflow was then corrected in the source.

The first matrix run exposed a navigation setup issue: navigating to the same hash did not reload the existing document. Fresh navigation now passes through about:blank. A restored mobile document also required the real Back action before selecting the saved note. Those failed attempts remain in the action journal.

Long native edit textareas initially grew beyond a useful editing viewport. Conversation and reservation editors now cap their visible editing height while preserving the complete value, native scrolling, appearance and field-sizing. The photography brief remains fully expanded for reading.

The first rectangle-only audit treated unpainted children of closed native details as visible controls. The final visibility check follows actual painting and still measures every open menu. Initial measurements, screenshots and failures were retained alongside the corrected observations.

The full [browser action journal](../../../../evidence/v08/ordinary-evolution-90/browser-actions.jsonl) preserves executed scripts, errors and returned results. The final recorded runtime error list is empty. None of these implementation decisions changes Review 88's rubric or scores.

## Package and verification

Seven frontend JavaScript files pass native Node syntax checking: [syntax results](../../../../evidence/v08/ordinary-evolution-90/syntax-checks.json). The 99,664-byte patch passed a dry run and actual application in an owned thin source directory. All 14 resulting files equal the frozen candidates byte for byte, and all 14 original preimages equal their frozen baselines: [patch validation](../../../../evidence/v08/ordinary-evolution-90/patch-validation.json). [Public preimage mapping](../../../../evidence/v08/ordinary-evolution-90/public-preimages.json) preserves the relationship to the original artifact paths.

The [repository structure and maintained-link check](../../../../evidence/v08/ordinary-evolution-90/repository-check.json) passes. Its initial single report-link failure is retained in the evidence. All owned browser contexts are closed and owned profiles/cache are removed; the [cleanup record](../../../../evidence/v08/ordinary-evolution-90/cleanup.json) reports root disk usage at 77%. The root server on port 19544 is unchanged. Existing dependencies and media are reused in place. Product source, complete native inputs and outputs, failed attempts, final screenshots and preimages are retained.
