# Refinement 314 — evidence index

All evidence remains in the evidence directory. Links below are relative. The complete explanation is in [HANDOFF.md](HANDOFF.md); first product failures and collection incidents are in [FIRST-FAILURES.md](FIRST-FAILURES.md). Independent reviewers start only from [REVIEWER-START.md](REVIEWER-START.md).

## Rendered directions, same original native workspace

| Viewport | A: open rail | B: warm paper |
| --- | --- | --- |
| 1440 x 900 | [A](../../../../evidence/v08/actual-refinement-314/screenshots/route-a-open-rail-v4-1440x900.jpg) | [B](../../../../evidence/v08/actual-refinement-314/screenshots/route-b-warm-paper-v4-1440x900.jpg) |
| 390 x 844 | [A](../../../../evidence/v08/actual-refinement-314/screenshots/route-a-open-rail-v4-390x844.jpg) | [B](../../../../evidence/v08/actual-refinement-314/screenshots/route-b-warm-paper-v4-390x844.jpg) |
| 320 x 568 | [A](../../../../evidence/v08/actual-refinement-314/screenshots/route-a-open-rail-v4-320x568.jpg) | [B](../../../../evidence/v08/actual-refinement-314/screenshots/route-b-warm-paper-v4-320x568.jpg) |

[Actual route geometry](../../../../evidence/v08/actual-refinement-314/two-route-geometry.json). Route B was selected after rendered inspection. Both routes preserve the original archive state.

## Matched Today composition

| Viewport / method | Frozen 312 before | Implemented paper after |
| --- | --- | --- |
| 1440 x 900 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-normal-1440x900.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-normal-1440x900.jpg) |
| 1440 x 900 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-fixed-root-text200-1440x900.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-fixed-root-text200-1440x900.jpg) |
| 1440 x 900 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-root-text200-1440x900.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-root-text200-1440x900.jpg) |
| 390 x 844 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-normal-390x844.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-normal-390x844.jpg) |
| 390 x 844 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-fixed-root-text200-390x844.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-fixed-root-text200-390x844.jpg) |
| 390 x 844 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-root-text200-390x844.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-root-text200-390x844.jpg) |
| 320 x 568 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-normal-320x568.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-normal-320x568.jpg) |
| 320 x 568 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-fixed-root-text200-320x568.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-fixed-root-text200-320x568.jpg) |
| 320 x 568 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-root-text200-320x568.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/after-today-root-text200-320x568.jpg) |

[Before method](../../../../evidence/v08/actual-refinement-314/baseline-today-methods.json) · [After geometry, full titles, original images and load groups](../../../../evidence/v08/actual-refinement-314/after-today-matched-layouts.json).
The matched Today matrix is from build second. Subsequent changes address popup placement, enlarged workout fields, and header wrapping at the extreme native zoom width. [Final fifth-build desktop](../../../../evidence/v08/actual-refinement-314/screenshots/final-source-today-before-whole-cold.jpg) retains the selected composition. Each screenshot has adjacent raw JSON.

## Actual menu and live-save controls

| State | First observed failure | Qualified control |
| --- | --- | --- |
| More actions 390 x 844 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-workout-more-390x844.jpg) | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-normal-390x844.jpg) |
| More actions 320 x 568 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-workout-more-320x568.jpg) | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-normal-320-template-focused.jpg) |
| More 390 x 844 / fixed-root-text 200 | Retained in first-failure records | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-fixed-root-text200-390x844.jpg) |
| More 390 x 844 / root-text 200 | Retained in first-failure records | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-root-text200-390x844.jpg) |
| More 320 x 568 / fixed-root-text 200 | Retained in first-failure records | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-fixed-root-text200-320x568.jpg) |
| More 320 x 568 / root-text 200 | Retained in first-failure records | [Final fifth build](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-root-text200-320x568.jpg) |

[Original widths 465 / 535](../../../../evidence/v08/actual-refinement-314/baseline-menu-first-failure.json) · [Final native keyboard/menu rectangles](../../../../evidence/v08/actual-refinement-314/final-menu-reflow-and-keyboard.json) · [Final action reachable](../../../../evidence/v08/actual-refinement-314/screenshots/final-menu-last-action-root-text200-320x568.jpg).

| Live Saved feedback | Before | Qualified field visibility |
| --- | --- | --- |
| 1440 x 900 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-normal-1440x900.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/final-workout-desktop-normal-with-feedback.jpg) |
| 1440 x 900 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-fixed-root-text200-1440x900.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/final-workout-desktop-fixed-root-text200-with-feedback.jpg) |
| 1440 x 900 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-root-text200-1440x900.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/final-workout-desktop-root-text200-with-feedback.jpg) |
| 390 x 844 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-normal-390x844.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-normal-390x844.jpg) |
| 390 x 844 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-fixed-root-text200-390x844.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-fixed-root-text200-390x844.jpg) |
| 390 x 844 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-root-text200-390x844.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-root-text200-390x844.jpg) |
| 320 x 568 / normal | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-normal-320x568.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-normal-320x568.jpg) |
| 320 x 568 / fixed-root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-fixed-root-text200-320x568.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-fixed-root-text200-320x568.jpg) |
| 320 x 568 / root-text 200 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-focus-root-text200-320x568.jpg) | [After with feedback](../../../../evidence/v08/actual-refinement-314/screenshots/after-focus-root-text200-320x568.jpg) |

[Original actual toast hit](../../../../evidence/v08/actual-refinement-314/baseline-saved-toast-first-failure.json) · [Full matrix including first desktop overlap](../../../../evidence/v08/actual-refinement-314/after-focus-matched-visible-feedback.json) · [Corrected desktop field geometry](../../../../evidence/v08/actual-refinement-314/final-desktop-enlarged-full-input-visible.json).
Mobile focus controls are from build second; corrected desktop reflow controls are from build third. Later menu-origin changes have their own fifth-build observations. These earlier qualified observations are retained with their actual capture provenance.

## Native Chrome Appearance zoom 200

| Outer viewport | Before Today | After Today | Live Saved control |
| --- | --- | --- | --- |
| 1440 x 900 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-chrome200-1440x900.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/final-today-chrome200-1440x900.jpg) | [New feedback present](../../../../evidence/v08/actual-refinement-314/screenshots/final-workout-chrome200-visible-feedback-1440x900.jpg) |
| 390 x 844 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-chrome200-390x844.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/final-today-chrome200-390x844.jpg) | [New feedback present](../../../../evidence/v08/actual-refinement-314/screenshots/final-workout-chrome200-visible-feedback-390x844.jpg) |
| 320 x 568 | [Before](../../../../evidence/v08/actual-refinement-314/screenshots/baseline-today-chrome200-320x568.jpg) | [After](../../../../evidence/v08/actual-refinement-314/screenshots/sealed-today-native-chrome200-320x568.jpg) | [New feedback present](../../../../evidence/v08/actual-refinement-314/screenshots/sealed-native-chrome200-320-visible-feedback-62_5.jpg) |

[Before native method](../../../../evidence/v08/actual-refinement-314/baseline-native-chrome200-method.json) · [Initial native captures, including first 320 focus failure](../../../../evidence/v08/actual-refinement-314/final-native-chrome200-method-and-visible-feedback.json) · [Corrected 320 actual INPUT/new-toast control](../../../../evidence/v08/actual-refinement-314/sealed-native-chrome200-320-visible-feedback.json).
Actual CSS viewports were 720×450, 195×422 and 160×284, DPR 2. Fixed-root text enlargement used DPR 1 and is a separate method.

## Whole-process offline and empty restore chain

- [Whole Chrome/server absent before offline](../../../../evidence/v08/actual-refinement-314/whole-cold-closed-process-port-proof.json)
- [Offline before first navigation; actual onLine and bypass-SW no-store failure](../../../../evidence/v08/actual-refinement-314/whole-cold-offline-proof.json)
- [Offline original downloads, full note and complete export](../../../../evidence/v08/actual-refinement-314/whole-cold-native-daily-results.json)
- [Online → cold: 108 records, full header and 3 media equal](../../../../evidence/v08/actual-refinement-314/whole-cold-native-parity.json)
- [First database: all 72 tables empty before login](../../../../evidence/v08/actual-refinement-314/fresh1-empty-database-before-login.json)
- [First fresh profile and empty cookies](../../../../evidence/v08/actual-refinement-314/fresh1-empty-browser-and-state-created.json)
- [Cold → first empty: complete values/drafts/bytes equal](../../../../evidence/v08/actual-refinement-314/fresh1-complete-native-parity.json)
- [Delete / Undo: 117-record native values equal](../../../../evidence/v08/actual-refinement-314/new-work-native-set-undo-parity.json)
- [New completed work: six sets, keyboard/touch and 1413-character note](../../../../evidence/v08/actual-refinement-314/new-workout-keyboard-touch-and-note.json)
- [All original 108 records and original plan draft unchanged](../../../../evidence/v08/actual-refinement-314/original-through-new-work-native-parity.json)
- [Second database: all 72 tables empty before login](../../../../evidence/v08/actual-refinement-314/fresh2-empty-database-before-login.json)
- [Second fresh profile and empty cookies](../../../../evidence/v08/actual-refinement-314/fresh2-empty-browser-and-state-created.json)
- [Final → second empty:119 records, full header and 4 media equal](../../../../evidence/v08/actual-refinement-314/second-empty-complete-native-parity.json)
- [Restored new note and actual original attachment download](../../../../evidence/v08/actual-refinement-314/second-empty-native-new-work-observed.json)

## Raw text and originals

- [original-note-native-undo-redo.json](../../../../evidence/v08/actual-refinement-314/original-note-native-undo-redo.json)
- [original-note-undo-correction.json](../../../../evidence/v08/actual-refinement-314/original-note-undo-correction.json)
- [original-note-single-insertion-undo-control.json](../../../../evidence/v08/actual-refinement-314/original-note-single-insertion-undo-control.json)
- [first-per-key-undo-native-values.json](../../../../evidence/v08/actual-refinement-314/first-per-key-undo-native-values.json)
- [original-online-native-downloads.json](../../../../evidence/v08/actual-refinement-314/original-online-native-downloads.json)
- [new-work-native-set-undo.json](../../../../evidence/v08/actual-refinement-314/new-work-native-set-undo.json)
- [new-complete-workout-final-values.json](../../../../evidence/v08/actual-refinement-314/new-complete-workout-final-values.json)

Raw decoded complete headers/records are in the business subdirectory, grouped by each comparison report. No strings are trimmed. All original failures and controls are retained separately.

## Actual native downloads

Each file below came from a browser-level completed.filePath event and has a unique action directory. The receipt includes every native download progress event.

| Native action | Actual file | Receipt | Bytes |
| --- | --- | --- | --- |
| baseline-native-before-candidate | [training-atlas-04 e 6 fb 31-63 ef-42 ed-b 28 f-2580 a 815 ea 9 f.atlas](../../../../evidence/v08/actual-refinement-314/downloads/baseline-native-before-candidate/training-atlas-04e6fb31-63ef-42ed-b28f-2580a815ea9f.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/baseline-native-before-candidate.json) | 209547 |
| cold-complete-native-backup | [training-atlas-6 ce 67 bed-8083-44 f 1-878 f-d 052 b 8614630.atlas](../../../../evidence/v08/actual-refinement-314/downloads/cold-complete-native-backup/training-atlas-6ce67bed-8083-44f1-878f-d052b8614630.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/cold-complete-native-backup.json) | 209547 |
| cold-original-bench | [bench-setup-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-bench/bench-setup-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-bench.json) | 34982 |
| cold-original-squat | [squat-setup-205.png](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-squat/squat-setup-205.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-squat.json) | 35551 |
| cold-original-travel | [hotel-carry-route-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-travel/hotel-carry-route-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/cold-original-travel.json) | 37775 |
| final-new-work-complete-native-backup | [training-atlas-3 b 674 cdb-ecc 6-434 d-86 d 7-a 3662 c 691 d 80.atlas](../../../../evidence/v08/actual-refinement-314/downloads/final-new-work-complete-native-backup/training-atlas-3b674cdb-ecc6-434d-86d7-a3662c691d80.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/final-new-work-complete-native-backup.json) | 218371 |
| fresh 1-after-complete-restore-backup | [training-atlas-e 07 f 743 f-9 f 17-40 ab-9027-157 ef 49 de 288.atlas](../../../../evidence/v08/actual-refinement-314/downloads/fresh1-after-complete-restore-backup/training-atlas-e07f743f-9f17-40ab-9027-157ef49de288.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/fresh1-after-complete-restore-backup.json) | 209547 |
| new-work-after-set-undo-native | [training-atlas-fe 5 f 8305-fa 8 a-457 d-b 011-e 8 fc 9 d 5 d 0 a 72.atlas](../../../../evidence/v08/actual-refinement-314/downloads/new-work-after-set-undo-native/training-atlas-fe5f8305-fa8a-457d-b011-e8fc9d5d0a72.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/new-work-after-set-undo-native.json) | 215641 |
| new-work-before-set-delete-native | [training-atlas-ef 57796 e-f 47 c-4629-8545-ec 8 ef 2195 a 2 c.atlas](../../../../evidence/v08/actual-refinement-314/downloads/new-work-before-set-delete-native/training-atlas-ef57796e-f47c-4629-8545-ec8ef2195a2c.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/new-work-before-set-delete-native.json) | 215641 |
| new-work-original-bench-download | [bench-setup-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/new-work-original-bench-download/bench-setup-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/new-work-original-bench-download.json) | 34982 |
| online-final-build-original-backup | [training-atlas-a 0695110-7 fa 6-4 efd-b 2 d 1-796 e 2496 c 192.atlas](../../../../evidence/v08/actual-refinement-314/downloads/online-final-build-original-backup/training-atlas-a0695110-7fa6-4efd-b2d1-796e2496c192.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/online-final-build-original-backup.json) | 209547 |
| online-original-bench | [bench-setup-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/online-original-bench/bench-setup-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/online-original-bench.json) | 34982 |
| online-original-squat | [squat-setup-205.png](../../../../evidence/v08/actual-refinement-314/downloads/online-original-squat/squat-setup-205.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/online-original-squat.json) | 35551 |
| online-original-travel | [hotel-carry-route-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/online-original-travel/hotel-carry-route-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/online-original-travel.json) | 37775 |
| original-note-first-undo-native | [training-atlas-e 0 b 04 f 60-2943-4 f 2 b-a 7 da-e 24323539 bfe.atlas](../../../../evidence/v08/actual-refinement-314/downloads/original-note-first-undo-native/training-atlas-e0b04f60-2943-4f2b-a7da-e24323539bfe.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/original-note-first-undo-native.json) | 209613 |
| second-empty-new-work-original-bench | [bench-setup-avery.png](../../../../evidence/v08/actual-refinement-314/downloads/second-empty-new-work-original-bench/bench-setup-avery.png) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/second-empty-new-work-original-bench.json) | 34982 |
| second-empty-restored-complete-native-backup | [training-atlas-be 868 f 34-d 69 f-4 ba 7-b 94 a-1 e 0 ea 1 f 336 ca.atlas](../../../../evidence/v08/actual-refinement-314/downloads/second-empty-restored-complete-native-backup/training-atlas-be868f34-d69f-4ba7-b94a-1e0ea1f336ca.atlas) | [Events](../../../../evidence/v08/actual-refinement-314/downloads/second-empty-restored-complete-native-backup.json) | 218371 |

## Source, build and exact cleanup

- [Source freeze and six-file scope](source-freeze.json)
- [Complete patch](source-changes.patch)
- [Changed source after](source/after)
- [Final typecheck/build exit 0 and native configLoader commands](../../../../evidence/v08/actual-refinement-314/build-fifth-results.json)
- [Final typecheck log](../../../../evidence/v08/actual-refinement-314/typecheck-fifth.log)
- [Final build log](../../../../evidence/v08/actual-refinement-314/build-fifth.log)
- [All spawn/exit/native-download events](../../../../evidence/v08/actual-refinement-314/events.jsonl)
- [9 Chrome,8 server launchers/children, controller and 20 ports closed](../../../../evidence/v08/actual-refinement-314/CLEANUP.json)
- [First failures with product/collection distinctions](FIRST-FAILURES.md)
