# Ordinary evolution 179 — frozen sources and matched native evidence

Stillwork 51, Page Margin 14, and MANRI 17 address the nine concrete deductions in the sealed ordinary-cold-172 review. This delivery contains source changes and measured behavior; it assigns no new score. The original 97.5 / 97 / 98.5 scores and their complete cold-chain evidence remain unchanged.

Source frozen: `2026-12-07T09:36:25.547669+00:00`. Task: `413ff15638824530ba7f5819cfd07f46`.

## Frozen entry points

| Product | Operated before | Frozen candidate |
|---|---|---|
| Stillwork | `docs/studies/stillwork/refinement-50/demo/index.html` | `docs/studies/stillwork/refinement-51/demo/index.html` |
| Page Margin | `docs/studies/plain-brief-bookshop/refinement-13/index.html` | `docs/studies/plain-brief-bookshop/refinement-14/index.html` |
| MANRI | `docs/studies/plain-brief-photography/refinement-16/index.html` | `docs/studies/plain-brief-photography/refinement-17/index.html` |

`changes.patch` is the complete 150-line patch. `manifest.json` lists all 21 source files, the nine changed files, source snapshots, shared dependencies, and preserved owner configuration/credits. Canonical pages, gallery routing, the skill, actual apps, backend/configuration/database files, and Git were outside this change.

## Deductions and measured results

| Sealed deduction | Product change | Matched native result |
|---|---|---|
| S-V1 — broad prose measure | Center the existing textarea and preview at a maximum 66ch; preserve the full title and native editor. | At 1440×900, body width **736 → 594px** at the same 18px font. Full saved and pending bodies remain present. |
| S-W1 — linking leaves the conversation | After native Link document, rerender the conversation and focus Reply. Keep the explicit document action and native Undo. | Old result: editor, then **1** additional Conversation return. Candidate result: inbox, **0** return actions, focus `jump-reply`. Native Undo restores the full unlinked export; only `exportedAt` differs. |
| S-A1 — oversized conversation controls | Hide global navigation while mobile conversation detail is open; retain Back, Reply, document icon, and the existing action menu in one row. The selector also handles live viewport resize. | At 320×568 true 2×, fixed controls **199 → 69px**; reading region **369 → 499px**. Native Reply reaches the complete pending text and visible Save reply. |
| S-A2 — horizontal date/value tracking | Keep the semantic date row header. At narrow widths, present each day's unchanged metrics vertically beside their labels, within the existing table region. | At 320×568 true 2×, table **932.98 → 292px**; horizontal scroll range **656 → 0px**. All 14 rows and the complete 378-byte native CSV are equal. |
| B-V1 — stretched cover select | Align editor fields to the top of their grid cells. | Cover select height **121 → 50px**, matching the status select. Cover/note control top difference **71 → 0px**. |
| B-A1 — clipped 全部選書 | Give the native category select its content width; shorten the existing search placeholder to 搜尋 within the same row. | At 320×568 true 2×, select width **113.59 → 150.02px**, with the same 28px font. All four characters remain visible. Native category selection and search work. |
| B-A2 — editor controls consume height | Reduce heading/footer padding and heading type size; use visible 儲存 with full accessible name 儲存書目. | At 320×568 true 2×, heading/footer total **256.80 → 138.80px**. Save height **118 → 60px**, single line. Native Save was clicked and the full edit reloaded. |
| P-V1 — 開 / 始 orphan | Use the concise section heading 你喜歡的樣子。 | Full character ranges at 390×844 reproduce old lines `你喜歡的樣子，從這裡開 / 始。` and candidate single line `你喜歡的樣子。`. Heading height **88.78 → 44.39px**. |
| P-V2 — excess gallery preamble | Remove the repeated eyebrow/prose and reduce the gap before the existing filters/gallery. | At 390×844, first thumbnail starts at **y830.69 → y649.11**, a **181.58px** gain. The hero keeps its 411.72px height; gallery media, order, labels, favorites, and editing remain intact. |

The initial 60-case matrix is retained. Final Stillwork centering/mobile-navigation CSS is covered by ten additional frames, which replace the corresponding cases in `matrix-final.json`. Original frames and initial candidate source/patch remain available beside the final evidence.

## Native workload and comparison method

Six clean persistent browser profiles received the **original complete 172 native files through the applications' file chooser/import controls**. The initial import/export comparison traversed every object property and array item. Stillwork and Page Margin changed only their export timestamp; MANRI's entire object was identical.

The original workload includes both conversations, complete long document text, saved/pending replies, the two documents and their order/link; all nine books, the existing reservation, a two-book pending cart, full record modification draft and complete custom-book draft; and the MANRI inquiry with every original field, long notes, owner metadata, and ordered references. No fixture field was shortened. Subsequent matched edits append the same meaningful content to before and candidate data.

Four viewport sizes—1440×900, 390×844, 390×568, and 320×568—were run at normal and measured 2× text. A head stylesheet doubles each rendered element's computed font size and finite line height, including generated metric labels. The root remains 16px and zoom 1. Test code reads application DOM state and uses native controls; it does not rewrite application-owned DOM or inject stored records.

The complete evidence contains **50 measured 2× contexts and 7682 measured element records**, with zero font/finite-line-height mismatches and no document-width overflow. Long editor tests preserve complete expected/typed/Undo/Redo strings.

## Native save, reload, and restoration

- Stillwork and Page Margin completed full-field keyboard replacement, Ctrl+Z, Ctrl+Y, native Save at 320×568 true 2×, reload, and another pending edit. Page Margin's selection note received the same full-field Undo/Redo check. Both versions passed all whole-string comparisons.
- MANRI performed native Save/reload on its complete original inquiry, then a matched pending addition. Saved and pending timestamps remain in the native object.
- Candidate native exports then entered three genuinely blank profiles through the native import UI. Fresh profiles had no application data; Stillwork had only its UI-position key.
- Stillwork's **13,981-byte** and Page Margin's **11,610-byte** reexports match the complete input bytes after replacing only the newly generated `exportedAt` value. Every nested data property is equal. MANRI's **2,611-byte** reexport is byte-for-byte equal without replacement.
- Matched before/candidate final data differs only at independently generated native metadata: Stillwork `exportedAt`, the newly saved activity's `at` and time-derived `id`; Page Margin `exportedAt`; MANRI `savedAt` and `updatedAt`. Exact paths and values are preserved in the complete proof.

## Full media and output evidence

Before, candidate, and fresh-restored profiles each produced the same **nine complete book-cover SVG strings**, **14 image-element metadata records**, and **eight original JPEG byte streams**. Every JPEG is compared directly with the retained 172 original file. Owner settings, photo credits, native photo app code, and photo offline code are unchanged.

The existing reservation's native **728-byte** receipt is equal across all three phases, including complete saved notes and pickup metadata. This reflects the complete offline-final 172 fixture. The earlier 658-byte 172 receipt predates that fixture's saved note addition and remains retained in 172.

Stillwork's original saved reply downloads as the same **307 bytes** in all phases. Its complete original conversation records, pending reply, document order, linked conversation, and rendered preview are preserved.

MANRI produced native TXT and EML downloads in all phases. Python's MIME parser decoded the **3,261-byte** text body and the **2,611-byte** JSON attachment in full. The MIME body equals the native TXT bytes; the attachment equals the entire native JSON bytes. Recipient, decoded subject, saved metadata, all fields, and reference order are recorded. Files were downloaded locally.

## Source and runtime validation

All six candidate application/service-worker JavaScript syntax checks passed. `python3 scripts/check.py` passed maintained links and skill structure; its complete output, including the repository's retained archived-link inventory, is preserved.

Only new refinement cache names differ in the three service workers; remaining offline code is identical. Candidate workers installed their complete scoped asset sets: Stillwork 12 requests, Page Margin 9, MANRI 24. The sealed 172 whole cold server-off chain remains the offline behavior evidence because storage/import/offline algorithms were unchanged.

This task used only 24386/24387. The shared 19544 service was left running. Disk gating uses displayed `df -P /` percentage and requires strictly below 80%; observed capacity was 76%. Final cleanup details are in `cleanup.json`.

## Reading the evidence

Start with `benchmark.json` for numeric results, `manifest.json` and `changes.patch` for source, and `evidence-index.md` for raw paths. `screen-view-ledger.md` distinguishes images actually opened by the builder from generated evidence. `failure-ledger.md` preserves transport/measurement failures and initial candidate refinements. Full raw exports, MIME messages, receipts, screenshots, geometry, text measurements, source snapshots, and driver commands/results remain under `evidence/v08/ordinary-evolution-179`.
