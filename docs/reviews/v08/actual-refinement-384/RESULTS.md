# Training Atlas 384 — implementation and verification

## Frozen result

The candidate is `.artifacts/actual-refinement-384/after`. It contains the complete owned Atlas source, built frontend, the complete 60-file Skill from `docs/reviews/v08/skill-refinement-374/after`, every inherited native input, the matched 381 input, and `native/final-workspace.atlas`.

The fixed baseline is `.artifacts/actual-refinement-369/after`. Both versions were operated with the same full 381 input: 284 records, five attachments and nine drafts. The completed workspace contains **344 records, six attachments and eleven drafts**. Its native file is 627,051 bytes.

The sealed independent 381 result remains **8.19/10, daily use Yes, world class No**. Its review, score file and replay instructions are copied unchanged into `provenance/`. This implementation assigns no replacement score.

## Four observed problems and resulting behavior

| Surface | Replayed baseline | Frozen candidate |
|---|---|---|
| Exercise More, 320/root200 | Keyboard Enter opened five buttons at x −175.796875, width 407, right 231.203125. Their left side was outside the viewport. | The shared ActionMenu constrains its panel to the actual viewport and observes size changes. Final panel x 8, width 289, right 297. All five labels remain at 26 px; every button is inside the viewport and its center receives the intended hit. |
| Continuous Notes input | Appending a 51-character sentence to the complete 2,371-character note took 51 Undo operations to remove. The native textarea control removed it in one. The app wrote defaultValue 110 times during the probe. | One Undo removes the whole continuous sentence, and Redo restores the exact text. The probe records zero value/defaultValue writes. Paste, paragraph content, cursor insertion, save and unsaved drafts survive reload. |
| Japanese Health | Health monitor, Vitals, Stress monitor, Sleep stages, Energy and Log grip strength remained English after saved locale and reload. | 129 entries were added through the existing Japanese coverage dictionary. The actual page, grip form and status were observed in Japanese. English, Traditional Chinese and Japanese were each saved, reloaded, used to save real grip values, and read back. |
| Analysis and blank sidebar | At 320, Barbell Squat broke into “Barbel”, “l”, “Squat”; the blank Traditional Chinese Plans entry stacked its two characters vertically. | Series name and value use a natural narrow layout. The normal 320 label fits as a complete name. Large text reflows controls and statistics according to available text width. The Plans entry retains its direct position and horizontal label. |

The visual direction retains the forest green, lime, Atlas typography and real exercise imagery. The changes refine the existing hierarchy and controls without adding explanatory UI rows.

### Notes cause and correction

The textarea already used native editing and a persistent draft path. React's changing `defaultValue` caused DOM writes after every edit, disrupting Chrome's native transaction grouping. The correction removes that changing prop and lets the existing ref initialize the value once. The feedback element remains stable while its accessible label and generated visual content change. The existing native history, cursor handling, save operation and draft storage remain in use.

The same Chrome build and the same complete note were used for the baseline, native-control and after observations. Fresh saved Notes were also exercised with a prefix inserted at the beginning of the document, followed by Undo, Redo, touch Save and reload.

### Menu cause and correction

The exercise menu used a separate details layout with an intrinsic minimum width that exceeded the 320-pixel viewport at doubled text. The exercise menu now uses the existing shared ActionMenu. Its panel has a zero minimum inline size, viewport bounds, natural wrapping, available-height scrolling and ResizeObserver positioning.

The first candidate exposed a further real interaction issue: the panel was geometrically in bounds but the sticky workout header covered an option. That result remains in `after-menu-v1-stacking-failure.json`. The final stacking context raises the open exercise block and gives the menu an opaque surface. The final nine size/text cases include hit testing, and each actual action was opened through keyboard or touch.

## Real work and native continuity

| Stage | Records | Attachments | Drafts |
|---|---:|---:|---:|
| Preserved 369 ancestor | 233 | 4 | 7 |
| Matched complete 381 input | 284 | 5 | 9 |
| Warm lower workout and three-locale Health saves | 305 | 5 | 10 |
| Whole-cold offline upper workout | 320 | 5 | 10 |
| First recipient before import | 0 | 0 | 0 |
| First recipient after restore | 320 | 5 | 10 |
| Six-session plan, rehearsal, new image and new draft | 344 | 6 | 11 |
| Second recipient before import | 0 | 0 | 0 |
| Second recipient after restore | 344 | 6 | 11 |

The warm lower workout contains ten recorded sets and 2,473 characters of saved Notes. The offline upper workout contains ten sets and 1,394 characters of saved Notes. The between-recipient rehearsal contains six sets, 1,614 characters of saved Notes and a 1,902-character unsaved follow-up draft. All three complete saved notes were compared directly with the corresponding final native session record.

Between restorations, the actual UI created a three-week program starting 2026-12-14, with six dated lower/upper sessions. Each session has two exercises and three working sets per exercise. The plan notes and all three weeks were read through the interface after the second restore. A 1440×900 plan image was attached and previewed; its 71,845 original bytes equal the bytes in the native workspace.

The cold transition closed the whole browser, server and Xvfb. Sixteen owned process IDs disappeared and all involved ports closed. A new Chrome process started at about:blank. Offline mode was set before its first Atlas navigation, while the former server port remained closed. The offline workout, Notes, Finish, reload and native save completed in that state.

Both recipients used new profiles, new accounts and new runtimes. Each exported a native empty workspace before importing anything. The empty exports contain zero records, zero media and empty draft arrays. Native saves were completed through the same operating-system save dialog opened by the product.

## Full-value retention

Both restore comparisons report an identical record set, every complete record value, every complete header value and every original attachment byte after the explicit owner mapping. Manifest differences are listed, including all pre-existing archive-format fields. No field was silently discarded to produce a pass.

From 381 to the final native workspace, all 284 original record IDs remain. All three original plan drafts and six original session-note drafts retain their complete values. All five original media items retain every byte. The same direct comparison from the 369 ancestor retains all 233 records, its seven drafts and four original media.

The only original record fields that changed during this round are the locale-preference metadata:

| Record | Field | 381 original | Final |
|---|---|---|---|
| 76818294-baf0-4c8b-afab-dc612ce2717e | revision | 4 | 10 |
| same | updatedAt | 2026-12-09T10:07:52.022Z | 2026-12-09T11:49:10.443Z |

The 369 comparison separately lists revision 1 → 10 and updatedAt 2026-12-07T11:11:26.499Z → 2026-12-09T11:49:10.443Z. The preference data ends in English. Owner conversions are listed in each complete comparison, including their original raw field differences.

The final 344 records include 19 sessions, 183 sets, 69 exercise blocks, 19 plans, 19 plan versions, four training blocks, twelve exercises, six Health records, one preferences record, six media assets and six media links.

## Validation and operating state

- The final owned Vite build completed with 1,101 modules, using the owned config/cache/output and `--configLoader native`. The original dependency link was read only.
- TypeScript `--noEmit` exited 0.
- The repository check's original exit 1 is preserved. It reported only two document links in the separately owned `skill-cold-380` directory; they were reported to the parent for its correction.
- Workout and Notes were observed at 1440, 390 and 320 widths in normal, root200 and body200-fixed-root modes for both versions. Every relevant font size and numeric line height was measured.
- Exercise menus were opened in nine corresponding states. The final five options were hit tested; move down/up, images/videos, change exercise, superset and delete dialogs were actually operated. Session More was also opened at 320/root200.
- Native Chrome 200% was exercised at actual CSS viewport widths 1440, 390 and 320, with DPR 2 and CSS zoom 1.
- Analysis keyboard dates read 2026-12-01 = 1410, 2026-12-07 = 1512.5 and 2026-12-09 = 1862.5 kg·reps.
- Final stable Analysis at 390/root200 measured 517 elements with zero font mismatch, zero element overflow and zero document overflow.
- All browser, server and Xvfb processes were closed normally. Every owned port from 27300 through 27319 was closed. The final controller exit/drain receipt is recorded separately.

The frozen source was unchanged after the final build used for the warm, cold and recipient runs. The parent requested reuse of the existing complete candidate, neutral entry and source patch instead of another full source/dist archive. No additional full candidate archive was produced.

## Review files

Use `REVIEWER-START.md` for an independent entry, `REPLAY.md` for the operating sequence, `BENCHMARK.md` for matched comparisons, `RAW-FAILURES.md` for original failures and corrections, `source.patch` for the nine source changes, and `EVIDENCE-INDEX.md` for exact evidence paths.
