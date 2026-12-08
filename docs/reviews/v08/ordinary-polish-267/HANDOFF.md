# ordinary-polish267 — implementation handoff

## Delivered

The five products have runnable source copies, native before/final evidence, complete original260 exports, and subsequent native exports. The source package contains **65 files and dependencies, 18 changed canonical targets, and 10 changed JavaScript files with passing syntax checks**. [source-map.json](source-map.json) maps every before/apply-ready file to its target; [polish267.patch](polish267.patch) contains the exact change.

Open the [final-source gallery](index.html) or [before/after comparison](comparison.html). Every product has desktop1440 ×900, phone390 ×844, phone320 ×760, and200% text at the unchanged390 viewport. The final native records are in records/. All earlier outcomes, intermediate exports, logs and original image downloads remain in evidence/v08/ordinary-polish-267/.

The source also fixes an observed existing book-draft loss discovered during continuation work. Failed exports remain available. This phase assigns no review score or adoption decision.

## Run and apply

From /home/nvidia/ping/productive-ui:

~~~sh
python3 -m http.server 25440 --bind 127.0.0.1 --directory docs/reviews/v08/ordinary-polish-267
~~~

Open http://127.0.0.1:25440/. Each app uses its visible import controls; the gallery links its final native JSON and original input. The copies include the relative bookshop catalog/typography dependencies, Borrowed brand/fixture, and Stillwork's shared Manrope font/license.

The patch uses a/docs/... and b/docs/... paths relative to the repository. The before snapshot captures the source copied for this task;267 did not edit canonical files. Integration is the parent operator's next step.

## Changes and measured evidence

| Product | Change | Native evidence |
|---|---|---|
| Stillwork | Existing chart bars/legend/grid use the workspace sage/green palette; secondary type is darker and13px. The compact mobile mode control gains a grid icon, visible current view, border and accessible change-view name. Draft kept shares the reply-label row and follows the existing persistence result. | stillwork-clean-analytics-desktop.jpg, stillwork-clean-390.jpg, stillwork-clean-200.jpg, stillwork-sealed-mode-open-390.jpg. Keyboard Enter opened/closed the mobile menu. |
| 頁邊 | Reduced desktop space above the shelf while retaining the title and covers. Author14px/category13px, weight500, darker green at320. Different book edits now own separate pending drafts. | First shelf top347.03125 →289.03125px: **58px earlier**. bookshop-sealed-* and bookshop-sealed-metrics.json. |
| MANRI | Existing actual tainan-alley photograph moves to the first main gallery position. The family hero stays intact. 工作室 uses the existing desktop navigation/mobile menu. At200%, hero title and CTA wrap naturally. | manri-final-local-sequence-390.jpg, manri-final-390.jpg, manri-final-200.jpg, manri-final-200-menu.jpg. First photo ID tainan-alley; actual asset assets/tainan-alley.jpg. |
| Frame | Neutral thin border, zero decorative frame padding and no frame-like shadow around the original image. Complete filename and change-photo action share the existing row. Count units/auxiliary text stay together; save controls wrap into usable groups at200%. | frame-sealed-390.jpg, frame-sealed-200.jpg, frame-final-200-desktop.jpg. Downloaded original1400 ×933. |
| Borrowed | Core tool name gets heading emphasis; full accessory text remains beneath it. Stored title is untouched. Status/Undo wrap inside the existing header with space for close. Main and ledger action labels stay whole at200%. | borrowed-final-320.jpg, borrowed-final-200-feedback.jpg, borrowed-final-200.jpg, borrowed-final-200-ledger.jpg. Both main actions are32px and one text line. Undo restored the old location before reapplying. |

Complete native content is retained. No shorter display fixtures or application-state injection were used.

## Native continuation

| Product | Correction before restoration | Edit after fresh-profile restoration | Final native file |
|---|---|---|---|
| Stillwork | Mina's complete message retains the original request and adds pickup11:00. Daniel's unfinished reply was completed through typing and retained unsent. | Added14:45 arrival/window preparation to the same draft; reload retained it. | records/stillwork-final.json |
| 頁邊 | 台南巷口筆記480 →490. The original 手與土的日常 draft exposed the existing cross-book loss and was replayed from the complete260 input after the fix. | Fresh multi-draft import; save original new book and other pending selection note; edit 沿著河，慢慢走360 →365. Cancel a separate366 attempt while preserving another book's draft. | records/bookshop-sealed.json |
| MANRI | Completed original pending note; appointment correction2027/01/12 10:00 and follow-up2026-12-16. | Added arrival of worktable reference photos and clay/tool hand detail shots. | records/manri-final.json |
| Frame | Width24 →25.5cm; completed pending dust-backboard question. | Added pickup/backboard/hook confirmation. The earlier saved 背板加掛鉤，作品直向。instruction was explicitly retained after comparing the saved record with its imported unfinished draft. | records/frame-sealed.json |
| Borrowed | T03 home location 工具間 A-03 →工具間 A-03 上層; Undo and reapply. | Added returning the rotating brush/quick connector in one accessory bag. | records/borrowed-final.json |

content-preservation-final.json records the complete data comparison:

- Stillwork:2 conversations/2 documents; full document content/images unchanged; original message bodies and draft prefix retained.
- 頁邊:10 books after completing the original new-book draft,2 unchanged reservations; original titles/descriptions/media retained; every original unfinished-book field saved intact.
- MANRI:2 complete original inquiry objects unchanged, previous history retained, pending tracking note completed.
- Frame:8 records; titles/media retained; completed F-0108 is the only intentionally changed saved note.
- Borrowed:10 exact original stored names; full loans/queues/history unchanged; original reserve:T10 draft unchanged.

Original downloads were opened in native Chrome: book960 ×1280, MANRI1200 ×1800, Frame1400 ×933. Actual downloaded bytes match their original embedded images:459237,119169 and98248 bytes respectively. Frame was downloaded/opened again after fresh restoration.

## Observed book-draft loss and fix

The imported260 export contained the unfinished new book 手與土的日常. Editing another book assigned the single bookDraft field to that existing book; saving cleared it. The first corrected/final exports lost the unrelated pending new-book edit. Both downloads/bookshop-corrected.json and downloads/bookshop-final.json remain as evidence.

The source now uses bookDrafts[editingId]; the empty key owns the new book. Save/discard removes only the current key. The existing IndexedDB workspace and write queue stay in place. Import accepts legacy bookDraft and combines it with the optional map. Export keeps version1, all bookDrafts, and a meaningful legacy bookDraft: new-book draft first, otherwise the first remaining existing-book draft. Existing manager controls indicate 接續草稿; the existing add-book button shows 接續新書草稿 when appropriate.

Native replay:

1. Import the original complete260 JSON; inspect the original unfinished new book.
2. Edit/save another book's price; reload; compare the entire original draft.
3. Leave another existing-book edit pending; export two simultaneous drafts.
4. Fully close Chrome, open a fresh profile, import the new multi-draft file.
5. Resume/save the exact original new book at200%; the other draft remains.
6. Resume/save that draft; perform the next unrelated price edit and reload after visible save confirmation.
7. Cancel one pending edit; the unrelated draft remains.

Evidence: bookshop-draft-legacy-test.json, bookshop-multidraft-roundtrip.json, bookshop-sealed-metrics.json, downloads/bookshop-multiple-drafts.json, and the draft-specific gallery screenshots. The multi-draft export contains the empty key and book-1; its legacy field exactly equals the original new-book draft.

## Verification and preserved failures

One durable native Chrome/CDP worker used private profiles. UI clicks, typing, file choosers, downloads and reloads performed all data mutations. Text enlargement doubles actual text and line height while retaining390px viewport and16px root.

All five products have the viewport evidence and a fresh-profile restoration followed by an actual edit. Book-draft ownership additionally passed the legacy/new format round trip and independent discard test. The unchanged260 cold/offline behavior was not replayed across every product. syntax-final.json records10 passing JavaScript checks.

Actual failures remain in worker.jsonl, native-failed-attempts.json and failed-attempts.jsonl:

- Stillwork's first mode-control CSS lost text contrast to an existing more specific selector. The original screenshot is retained; final specificity and native captures corrected it.
- Book metadata initially retained previous sizes because of specificity; final measurements are14/13px.
- The existing book-draft loss was discovered by export comparison and fixed as above.
- The standalone Stillwork copy initially missed its shared Manrope font. Resource logs exposed404s. Unchanged canonical font/license were added to both copies; complete-font baseline/final captures are separate from retained early fallback-font captures. Native document.fonts reports Manrope loaded on both sides.
- Nine native-script failures include ambiguous success/desktop-mobile locators, choosing a hidden or changed route, checking selection text on a detail screen that does not render that field, an incorrect downloaded-file path, and reloading a book save before visible completion. The last case retained the value as a draft; resuming and waiting for 書目已儲存 completed it. The same worker resumed each attempt.
- Operational retries included the initial wrong project identifier, an oversized process-read bound, and a report-generation string syntax error. These did not mutate application data.

The final gallery uses complete dependencies and final records. Source freeze:2026-12-08T08:31:48.512890+00:00.

## Ownership and closeout

All writes are inside the three267-owned directories. Formal training-atlas/kanso, Morrow265, sealed261,260 inputs/reports, canonical source, shared services and Git were untouched. Original260 exports remain complete in the owned inputs directory.

Resource closure is recorded in evidence/v08/ordinary-polish-267/closeout.json. Durable task:08499c0e1c884a9d8705d9073584e81f. Worker:88a5c44224d34a98ba5c5564cb87cd9d. The task is completed after Chrome, the private25440 server, worker and disposable profile/cache directories are closed.

Closeout completed: worker exited0; worker39062, Chrome203902 and server43337 are absent; no listener remains on25440–25459. Private profile/cache directories were removed. Owned deliverables total35,784,446 bytes; overall disk use66.14%. The native gallery loaded all30 images. The patch dry run accepted all18 target files.
