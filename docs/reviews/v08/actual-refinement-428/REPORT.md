# Actual refinement 428 — author implementation record

## Result

The owned 428 candidate fixes the real Journal query field, removes the duplicate narrow Clear search row, and consolidates repeated active-workout framing. At 1440 × 1000, all four Cedar exercise cards are now fully visible. At 320 px, the native weight, reps, and RPE inputs retain at least 44 × 44 px. The complete supplied native was imported, continued, exported through the operating-system Save dialog, restored into a new empty workspace, continued again, and exported in full.

The original 414 source and 422 evidence remain immutable. The sealed 422 product judgement remains 85/100. This is an author implementation record and assigns no new score.

## Task and ownership

- Task: 47d69181e079418eba2e92dd6196e395
- One managed process: e29c7e7930b14c4e94793f0a9d907ba1
- Project: local/productive-ui, /home/nvidia/ping/productive-ui
- Allocation: ports 29100–29119; display :428
- Written scopes: docs/reviews/v08/actual-refinement-428, evidence/v08/actual-refinement-428, .artifacts/actual-refinement-428
- Input: evidence/v08/atlas-cold-422/natives/50-complete-receiver.atlas, copied intact to this task's natives/00-complete-input.atlas

The original request covered two observed Journal findings. The parent then authorized the observed 538 px active-card density issue. The task retained the established 414 typography, colour, illustrations, native editing, full input values, authored notes, and context. No formal repository, public site, Skill, git stage, or commit was changed.

## Exact source changes

Four files changed under .artifacts/actual-refinement-428/after/atlas-source/apps/web/src:

| File | Change and daily-use benefit |
| --- | --- |
| pages/Journal.css | Give the query field the flexible toolbar width. Keep a single 44 px clear target in the field. Remove wasted summary padding. Below 360 px, retain the filter icon and count while hiding its visible word, giving the actual query room to remain readable. |
| pages/Journal.tsx | Put one accessible Clear search action beside the input. Clearing resets the query limit and returns focus to the input without a scroll jump. Remove the separate Clear search action from the result summary. Preserve filter state. |
| components/SetLogger.tsx | Reuse the existing block context and group it with the plan reference below the exercise title. A folded card retains the recorded-set context and Show recorded sets control. |
| components/TrainingIdentity.css | Consolidate the context and plan bands, reduce inherited margins and repeated framing, and place the existing 1RM action beside the existing footer actions on wide cards. Expanded 1RM content occupies its full row. Below 360 px, preserve intrinsic input wrapping and impose a 44 px minimum width on native weight/reps/RPE fields. |

The exact final patch is evidence/v08/actual-refinement-428/source-overlay.patch (17,887 bytes). Full final copies of all four files are in .artifacts/actual-refinement-428/source-overlay/apps/web/src. Each copy was directly compared with the final built source and matched.

The complete owned source and compiled application remain in .artifacts/actual-refinement-428/after. Three builds completed with exit 0; build-01.log, build-02.log, and build-03.log preserve all output. The existing Vite large-chunk and mixed dynamic/static import warnings remain in those logs.

## Matched rendered results

All before/after states used the full supplied native, the actual query “90 seconds,” the same date range, and the same viewport. Headed Chromium reserved a 15 px vertical scrollbar. The results remained 2 records, 14 sets, and 2,122 kg·reps.

| Measurement | Before | Final |
| --- | ---: | ---: |
| Desktop 1440 × 1000 query input width | 32.3125 px | 911.578125 px |
| 390 × 844 first result top | 375.78125 px | 299.390625 px |
| 320 × 640 first result top | 423.78125 px | 321.78125 px |
| Final 390 px query width | — | 153.578125 px |
| Final 320 px query width | — | 140 px |
| Desktop three-set exercise card height | 538.671875 px | 437.578125 px |
| Desktop two-set exercise card height | 480.078125 px | 378.984375 px |
| Complete desktop cards visible | 2 of 4 | 4 of 4 |
| 390 px three-set exercise card height | 580.65625 px | 553.0625 px |

At 1440 × 1000, the first row begins at y155.8125 and the second at y609.390625; the final card ends at y988.375. Existing sets, authored note, plan reference, unit selection, Rest, Previous, New sets, and 1RM remain available.

At 320 × 640, all 30 visible native metric controls meet the target size. The measured weight field is 49.40625 × 44 px; reps and RPE are 44.40625 × 44 px. The document and client widths both equal 305 px. At 390 px they both equal 375 px. No horizontal overflow was observed.

### Primary visual evidence

All paths below are relative to evidence/v08/actual-refinement-428:

| State | Before | Final |
| --- | --- | --- |
| Desktop Journal query | 03-before-desktop-query.png | 16-after-desktop-query.png |
| 390 px Journal query | 04-before-390-query.png | 17-after-390-query.png |
| 320 px Journal query | 05-before-320-query.png | 18-after-320-query.png |
| Desktop active workout | 06-before-active-desktop.png | 13-after-active-desktop.png |
| 390 px active workout | 07-before-active-390.png | 14-after-active-390.png |
| 390 px editing neighbour | 08-before-390-editing.png | 15-after-390-editing.png |
| 320 px native fields | 36-original-unfinished-lower-320.png | 39-final-320-native-fields.png |

Geometry JSON accompanies the matched Journal and active captures. final-320-native-fields.json records the final metric controls.

## Actual affected flows

The keyboard moved from the query to Clear search. Space/Enter cleared the query and returned focus to the text input. Equipment filtering remained selected. Actual touch taps at 390 and 320 px cleared the query and focused the input; the filter control opened and closed. The one Clear search action stayed within the field row.

All eight Journal views were selected and rendered with the full data: week, day, month, year, range, cycle, exercise, and compare. Evidence includes journal-views.json and view-*.png. Actual interactions covered previous/next week, day and year; date selection; December month/day navigation; range start/end; comparison dates; the saved “Bench setup · 3 December” period; the December Base cycle; and Bench Press history.

Filtering for the actual barbell equipment with the query produced 1 record, 6 sets, and 1,770 kg·reps. The current-period and empty-results states were checked. journal-date-actions.json, journal-keyboard-filter-empty.json, and touch-clear.json retain the actual actions and values.

The active card retained folding and unfolding, the accessible Show recorded sets action, the existing 1RM expansion, and the Previous history. active-affected-controls.json preserves the relevant values. Native note editing and browser Undo/Redo were exercised on the original long unfinished note. The full typed, undone, and redone values are preserved in native-note-undo-redo.json.

## Complete native continuation

### Handoff files

| Native | Size | Records | Original media | Drafts |
| --- | ---: | ---: | ---: | ---: |
| natives/00-complete-input.atlas | 681,134 bytes | 383 | 7 | 12 |
| natives/40-complete-primary.atlas | 682,329 bytes | 383 | 7 | 12 |
| natives/50-complete-receiver.atlas | 683,169 bytes | 383 | 7 | 12 |

Both output files were saved using the real operating-system Save dialog. 31-native-save-dialog.png and 41-receiver-native-save-dialog.png preserve the dialogs; 32-primary-native-saved.png and 42-receiver-native-saved.png show the successful application result.

The receiving workspace was empty before restore (33-receiver-empty.png). The actual import completed with 383/383 records, 7/7 attachments, and 12/12 drafts (34-receiver-full-restore.png and receiver-restore.txt).

### Original values and deliberate continuation

All 383 record IDs and deletion states are retained. 382 record payloads are exactly unchanged. The only changed payload is the Cedar session note; its original saved 1,064-character note is retained in the final 1,797-character saved note. No exercise, set, plan, health, preference, media asset, or media link payload changed.

| Record kind | Count |
| --- | ---: |
| exercises | 12 |
| sessions | 22 |
| blocks | 76 |
| sets | 203 |
| plans | 21 |
| plan_versions | 22 |
| training_blocks | 5 |
| health | 6 |
| preferences | 2 |
| media_assets | 7 |
| media_links | 7 |

The 12 drafts comprise 2 plan drafts and 10 session-note drafts. Following the expected receiving-owner ID remap, 11 draft objects are exactly unchanged. The Cedar draft retains its complete original 1,364-character note as a prefix. Its only changed fields are baseNote and note. Draft generation remains 0.

The actual Cedar note sequence was:

1. Open the original 1,364-character unfinished note.
2. Append the Journal/interval comparison continuation; native Undo restores all 1,364 original characters and Redo restores the 1,527-character continuation exactly.
3. Save 1,527 characters, then leave a 1,613-character unfinished note.
4. Close the note, navigate away, close the browser context, reopen the same profile at 390 × 640, and resume the complete 1,613-character draft.
5. Export the complete primary native and restore it into the empty receiver.
6. Open the receiver draft and compare all 1,613 characters directly.
7. Continue the note to 1,797 saved characters, then leave 1,901 characters unfinished for the next visit.
8. Reload the final candidate, resume all 1,901 characters, and export the complete receiving native.

The original unfinished Lower A workout, its 0/6 state, current input values, and complete 1,433-character authored note were opened in the receiver and retained exactly. Full session history, five programs, both plan drafts, original health readings, and grip history were opened. The three visible grip entries retained left 36.2/36.4/36.6 and right 38.1/38.3/38.5, including their original device and position text.

### Media

Each of the seven original attachments was opened and downloaded through the application in both the primary and receiving workspace. Every receiving download is byte-for-byte equal to its primary counterpart. Each primary download is also byte-for-byte equal to a media payload in the original complete native. Original annotation text matched across both workspaces.

The retained original files include the two bench-setup attachments, hotel carry route, squat setup, Cedar three-week and six-session references, and the atlas412 setup reference. All originals remain under originals-primary and originals-receiver. The full values, names, sizes, annotations, and comparison results are in originals-primary.json, originals-receiver.json, and native-preservation.json.

The complete exported record and draft values are retained in native-input-full-values.json, native-primary-full-values.json, and native-receiver-full-values.json. This work added no hash, checksum, or fingerprint mechanism.

## First failures and corrections

FIRST-FAILURES.md and first-failures-full-inputs.json preserve the full initial inputs, browser failures, recovery actions, and the two real narrow-layout failures. The first 320 px candidate clipped the query at 83.578125 px; the final field is 140 px. The original narrow reps input was 35.8125 px; the final intrinsic minimum gives 44.40625 px. Their original screenshots remain alongside the final ones.

## Package and closure

Neutral product entry: docs/reviews/v08/actual-refinement-428/REVIEWER-START.md.

Portable package instructions: .artifacts/actual-refinement-428/PORTABLE.md.

The final source, compiled frontend, exact four-file overlay, full native files, complete values, original media, profiles, state, transcripts, and first failures are retained. Dependencies and the full exercise-media catalogue use the existing preserved read-only packages.

Both browser contexts closed normally. The browser RPC, primary launcher, receiving launcher, baseline launcher, and X428 all exited 0. The allocated ports had no listeners and the X428 socket was absent. Only the closed profiles' Cache, Code Cache, and GPUCache directories were removed. The controller's final exit code and drained cursor are recorded in CLOSURE.json after the final drain.
