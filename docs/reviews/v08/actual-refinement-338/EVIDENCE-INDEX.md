# Atlas 338 — evidence index

All paths below are relative to `/home/nvidia/ping/productive-ui`. This index links the complete operated record and retained first failures. The neutral reviewer entry is `docs/reviews/v08/actual-refinement-338/REVIEWER-START.md`; the implementation report is `REPORT.md` in that directory.

## Frozen source and replay

| Artifact | Location |
| --- | --- |
| Final frozen source, dist, native build config, tools and original input | `.artifacts/actual-refinement-338/frozen/` |
| Complete portable final package | `docs/reviews/v08/actual-refinement-338/atlas-refinement-338-portable.tar.gz` |
| Complete matched before source/dist package | `docs/reviews/v08/actual-refinement-338/atlas-refinement-338-before.tar.gz` |
| Full six-file application patch | `docs/reviews/v08/actual-refinement-338/full-source.patch` |
| Exact affected and unchanged file facts | `evidence/v08/actual-refinement-338/source-file-facts.json`; `docs/reviews/v08/actual-refinement-338/SOURCE-EQUIVALENCE.md` |
| Package contents and exact bytes | `portable-package-facts.json`, `before-package-facts.json` |
| Actual extracted-package rebuild | `portable-rebuild.json`, `portable-rebuild.log` |
| Packaged tool syntax and actual browser launch/close | `portable-tool-syntax.json`, `portable-browser-tool-smoke.json`, `portable-browser-tool-smoke.log` |
| Runtime attribution and first setup observations | `runtime-setup.json`, `setup-observations.json` |
| Alternative design decision | `docs/reviews/v08/actual-refinement-338/DECISION.md`, `candidate-a.css`, `candidate-b.css` |
| First no-op save implementation snapshot | `docs/reviews/v08/actual-refinement-338/WorkoutForm.before-noop.tsx` |

Unless a full path is shown, subsequent evidence filenames resolve under `evidence/v08/actual-refinement-338/`. The final package is 8,111,823 bytes; the before package is 8,097,583 bytes. Both exclude dependencies and the common static exercise media.

Shared complete 325 media: https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz . Its top-level directory is `atlas-media/`; extract directly into the candidate root. The original 2,658 files occupy 1,041,328,346 uncompressed bytes; the release archive is 1,026,298,458 bytes. The local candidate uses the same unchanged full 325 directory. Three user attachments also remain inside every nonempty native archive.

## Matched visual evidence

| Condition | Raw observations | Screens |
| --- | --- | --- |
| Normal 1440×900, 390×844, 320×740 | `before-normal.json`, `final-normal.json` | `screens/{before,final}-normal-{1440,390,320}-{viewport,full}.png` |
| Both current Skill text200 methods, all three sizes | `before-text200.json`, `final-text200.json` | `screens/{before,final}-{root200,fixedroot200}-{1440,390,320}-{viewport,full}.png` |
| Two material rendered alternatives | `candidate-comparison.json` | `screens/candidate-{a,b}-root200-{1440,320}-{viewport,full}.png` |
| Actual Chrome Page zoom 200%, qualified online before/after pair | `matched-native-page200.json`, `matched-native-before-runtime.json`, `matched-native-after-runtime.json` | `screens/matched-native-page200-{before,after}-{1440,390,320}-{viewport,full}.png` |
| Actual Chrome zoom settings | `before-page200.json`, `final-page200.json` | `screens/{before,final}-chrome-zoom-setting-200.png` |
| Direct Notes and remembered Workouts destination | `before-nav-notes.json`, `after-history-entry.json`, `final-direct-notes.json` | `screens/before-notes-390.png`, `screens/final-unfinished-workout-390-{viewport,full}.png`, `screens/final-unfinished-notes-390-viewport.png`, `screens/final-unfinished-workout-320-viewport.png` |

The qualified native-page series uses actual browser zoom: physical widths 1440/390/320 yield CSS widths 720/195/160, with DPR 2 and the root font remaining 16px. It records online before/after states on original data. The exact capture program is `docs/reviews/v08/actual-refinement-338/matched-native-capture.mjs`. Earlier Playwright screenshot framing and initial CDP full-page clip failures remain in their original filenames; see `FIRST-FAILURES.md`. Use the qualified matched-native series for paired page-zoom observations.

Text200 records preserve initial snapshot, applied font/line-height/native-control checks, geometry, full-page observations and dynamic-node additions. Connected elements have zero font, numerical line-height and appearance mismatches in the six final cases. Some helper `complete` values are false because responsive chart or synchronization text was added after the initial snapshot; those observations remain explicit in `final-text200.json` and the report.

## Real operated controls and rendered checks

| Flow | Evidence |
| --- | --- |
| Both text200 methods at 320, weight input, Tab, complete note, Escape, More → Health/Food | `operated-text200.json`; `screens/final-{root200,fixedroot200}-{workout,weight,notes,more}-320-*.png` |
| Actual page200 at 160 CSS, weight input, Tab, complete note and Escape | `operated-page200.json`, `page200-native-capture-observation.json`; `screens/final-page200-weight-160css-native-cdp.png`, `screens/final-page200-notes-160css-viewport.png` |
| Rendered Today and Notes at 320 | `rendered-audit-today-320.json`, `rendered-audit-notes-320.json` |
| Five affected states, axe result including incomplete findings | `axe-affected-views.json` |
| Manual paint, contrast, focus and settled state observations | `manual-affected-audit-observations.json`, `manual-affected-audit-settled.json` |
| Final application build and TypeScript | `build-final.log`, `typecheck-final.log` |

## Complete original data and the observed no-op defect

| Claim / operation | Evidence |
| --- | --- |
| Original 108-record native input, three original files | `inputs/atlas-original.atlas`, `inputs/originals/`, `decoded/original-input/` |
| Full original six notes, three plans and unfinished plan draft in operated UI | `original-notes-ui.json`, `original-plans-ui.json`, `original-draft-ui.json` |
| Original attachment previews and native downloads, complete byte comparisons and annotations | `native-original-downloads.json`; `screens/final-original-{squat,bench,hotel}-preview.png` |
| Matched original import/export before UI changes | `original-to-before.json`; `downloads/before-original.atlas` |
| First observed product no-op failure, preserved | `original-to-final.json`, `before-to-final.json`; `downloads/final-original.atlas` |
| Native Undo collection, including first failed assertion and actual complete restoration | `note-undo-native-observations.json`, `note-undo-native-observations-complete.json`, `actions.jsonl` |
| Initial post-fix note no-op comparison, including the actual extra retained editor draft | `no-op-save-comparison.json`; `downloads/after-note-noops.atlas` |
| Fresh original input: unchanged Save and edit → native Undo → Save | `clean-original-noop-operations.json`, `clean-original-noop-exact.json`; `downloads/clean-original-{before,after}-noop.atlas` |
| Complete original-to-clean-final records, relationships, revisions, timestamps and attachment bytes | `clean-original-final-equality.json` |

The first no-op Save retained the exact note text but advanced the original session revision from 3 to 4 and changed its update timestamp. The final fix reuses the existing session row when the existing save action has no changed field. The fresh final original comparison preserves every original record value except expected import owner mapping; native export also writes existing empty draft collections. The paired final no-op exports have zero record, header or original-file differences.

## Genuine new work, corrections and reopen

| Operation | Evidence |
| --- | --- |
| New workout, three logged sets, genuine rep correction, complete new note correction, finish/history/reopen/reload | `new-workout-corrected-reopened.json`, `new-workout-note-expected.txt`; `screens/final-new-workout-corrected-390-{viewport,full}.png`, `screens/final-new-note-reopened-390.png` |
| New plan, new version, carry-distance correction, complete 1,064-character note and reopen | `new-plan-corrected-reopened.json`; `screens/final-new-plan-corrected-390-full.png`, `screens/final-new-plan-note-390.png` |
| Recent-change presentation on genuine new values | `new-work-progress.json`; `screens/final-progress-new-work-1440.png` |
| Full 117-record delta from original data, full new entities and program relationship | `genuine-new-work-delta.json`; `downloads/main-online.atlas` |
| New genuine note unchanged Save and edit → native Undo → Save | `fixed-noop-complete-work-operations.json`, `fixed-noop-complete-work.json`; `downloads/main-after-noops.atlas` |

## Whole-browser/server cold offline path

| Stage | Evidence |
| --- | --- |
| Own browser/controller/server closure and all 20 ports closed before cold reopen | `cold-before-close-processes.json`, `cold-all-closed-confirmed.json` |
| Offline before first navigation with server stopped; cold first view | `cold-offline-first-navigation.json`, `private/cold-offline-browser-events.json`; `screens/cold-offline-first-1440.png` |
| Complete seven original/new notes in actual UI | `cold-offline-full-notes.json` |
| Offline unchanged note Save, all 117 records and header unchanged | `cold-offline-noop-equality.json`; `downloads/cold-offline-noop.atlas` |
| Genuine offline note extension, Save and reopen; exact delta | `cold-offline-genuine-note.json`, `cold-offline-genuine-note-delta.json`; `screens/cold-offline-genuine-note-reopened.png` |
| All three original attachment previews/downloads offline with complete byte equality | `cold-offline-original-downloads.json`; `screens/cold-offline-{squat-setup-205,bench-setup-avery,hotel-carry-route-avery}.png` |
| Original draft and corrected full new plan reopened offline | `cold-offline-plans-full.json` |
| Final native transfer export after all views | `cold-final-view-equality.json`; `downloads/cold-offline-transfer.atlas` |

## Two genuinely empty transfers

| Stage | Evidence |
| --- | --- |
| Empty profile/runtime 1: native zero records, originals and drafts before import | `empty1-native-empty.json`; `downloads/empty1-before-import.atlas`; `screens/empty1-before-import.png` |
| Cold final archive → empty 1, all 117 records and three original bytes | `offline-to-empty1.json`; `downloads/empty1-after-import.atlas` |
| Original and new complete notes reopened and saved unchanged in empty 1 | `empty1-original-new-note-ui.json`, `empty1-noop-exact.json`; `downloads/empty1-after-noops.atlas` |
| Empty profile/runtime 2: native zero records, originals and drafts before import | `empty2-native-empty.json`; `downloads/empty2-before-import.atlas`; `screens/empty2-before-import.png` |
| Empty 1 native export → empty 2 | `empty1-to-empty2.json`; `downloads/empty2-after-import.atlas` |
| Empty 2: all seven complete notes, original draft, full new plan and unfinished workout | `empty2-seven-full-notes.json`, `empty2-plans-full.json`, `empty2-unfinished-workout.json`; `screens/empty2-unfinished-workout-390.png` |
| Final native empty-2 export after operated views, complete equality | `empty2-final-view-equality.json`; `downloads/empty2-final.atlas` |

Every comparison directory under `decoded/` retains full `records.jsonl`, parsed complete records, inventory and all original attachment files. The raw native archives are retained alongside those values. The inherited parser reads the archive's existing chunk references; no new hash, checksum or fingerprint mechanism was added.

## Runtime-specific inherited evidence

Original 334 results remain under `docs/reviews/v08/actual-cold-334/` and `evidence/v08/actual-cold-334/`. Consult its `EVIDENCE-INDEX.md`, `chrome152-reproduction-excerpt.log`, `private/chrome152-reproduction-process.log`, `offline-runtime-comparison-setup.json`, `offline-runtime159-results.json` and `offline-runtime159-media.jsonl` for both first Chrome 152 SIGTRAP failures and the same-profile/path success on 159.

The source inspection found no concrete download-lifecycle defect explaining those crashes. The 338 source keeps object-URL, download and backup logic unchanged. This run uses the existing Chrome for Testing 159 location supplied by root, and retains its own native offline download values/bytes. Source equivalence is documented at the exact file level.

## Run record and cleanup

`actions.jsonl` is the complete browser-controller action ledger, including code, timestamps, full results and all failed actions. `FIRST-FAILURES.md` describes every recorded failed action and the retained collection/setup corrections. `browser-event-summary.json` summarizes the unchanged underlying private event logs; raw files retain HTTP failures, offline request failures and lifecycle events.

`process-ledger.json`, `process-cleanup-final.json` and `docs/reviews/v08/actual-refinement-338/PROCESS-CLEANUP.md` record own process completion, output drainage and final closure of ports 26640–26659. Formal deployments, their data/dependencies/configuration and other tasks' processes were not modified.

## Native file inventory

| Native file | Exact bytes |
| --- | ---: |
| downloads/after-note-noops.atlas | 212447 |
| downloads/before-original.atlas | 209569 |
| downloads/clean-original-after-noop.atlas | 209569 |
| downloads/clean-original-before-noop.atlas | 209569 |
| downloads/cold-offline-new-work.atlas | 222919 |
| downloads/cold-offline-noop.atlas | 222617 |
| downloads/cold-offline-transfer.atlas | 222919 |
| downloads/empty1-after-import.atlas | 222919 |
| downloads/empty1-after-noops.atlas | 222919 |
| downloads/empty1-before-import.atlas | 851 |
| downloads/empty2-after-import.atlas | 222919 |
| downloads/empty2-before-import.atlas | 851 |
| downloads/empty2-final.atlas | 222919 |
| downloads/final-original.atlas | 209569 |
| downloads/main-after-noops.atlas | 222617 |
| downloads/main-online.atlas | 222617 |
| inputs/atlas-original.atlas | 209526 |
