# Training Atlas refinement404 — implementation and work report

## Outcome

Candidate404 is frozen at **2026-12-09T17:12:06.131Z**. The original product verdict **90.62/100** and Phase2 Skill verdict **82.15/100** remain sealed and unchanged.

The four requested changes were implemented in ten changed/new files. Three requested areas pass the exercised paths. The new image viewer works at ordinary 1440, 390, and 320 widths, including original-size reading, scrolling, download, focus return, and cold offline use; its **320-width, 200% text enlargement layout has a remaining clipping defect**. Plan-note native Undo also remains character-by-character in the observed typing sequence. These are recorded failures, not completed criteria.

This work followed the 401 product diagnosis and the Skill399 assessment. It is an informed refinement, not a fresh novice experiment or an independent rescore.

## Deliverables

- `candidate/`: ten complete changed/new source files.
- `source.patch`: unified patch relative to the Training Atlas source root.
- `REVIEWER-START.md`: neutral independent-review entry.
- `REPLAY.md`: exact build/launch/data/browser instructions.
- `SOURCE-FROZEN.md`: frozen-candidate declaration.
- Frontend: `.artifacts/actual-refinement-404/atlas-dist`.
- Base source/backend: `.artifacts/actual-refinement-396/after/atlas-source`, read-only.
- Complete evidence: `evidence/v08/actual-refinement-404/`.

The build reads unchanged source from 396 and links existing public assets. It does not copy a complete source tree, install dependencies, or modify the formal Training Atlas/Kanso repositories.

## Changes and observed behavior

| Area | Change | Observation |
|---|---|---|
| Original image reading | Native fullscreen dialog, Fit, actual-size percentage control, zoom in/out, scrollable original image, download, Escape, and return focus | Ordinary 1440/390/320 work passed. A 1440×900 original displayed at 1440px width in actual-size mode. Arrow keys moved the image viewport; resizing retained the chosen scale. Closing returned focus to the original attachment button. |
| Plan draft discovery | Existing program count, week control, day row, and Add session entry show pending work; the existing action resumes it | All three original plan drafts were visible and opened through those entries. Full notes of 1049, 2264, and 2208 characters matched the original input. No separate secondary-function row was added. |
| Recording action | Camera control is named “Record video for set 1” rather than “Record set 1,” with corresponding localized copy | The actual focused button exposed that accessible name. It stays distinct from logging a completed set. |
| Empty desktop page | Smaller desktop plate and tighter hero height while retaining the original heading size and actions | At 1440×900, the empty page document height changed from 963 to 900. Both start and import actions remain visible. |

Matched before/after screenshots use the same complete original native input at 1440×900, 390×844, and 320×568. Reference/candidate home content dimensions matched exactly in those comparisons. The plan controls and draft state add information within the existing rows and actions.

Useful screenshots are `05-baseline-empty-settled-1440`, `35-recipient-a-empty`, the `10-*` home/library matrix, `11-*` program matrix, `12-*` image comparison, `16/17/18-final-image-*`, and `26-final-program-390`.

## Real editing and accessibility

A meaningful existing workout note was extended through normal keyboard input. Native Undo restored the prior text; native Redo restored the typed text; Save notes followed by reload returned the saved result. Full before/typed/Undo/Redo/reloaded values are in `raw/workout-native-undo-redo.json` and `raw/workout-saved-reloaded.json`.

Plan draft continuation preserved all original notes, entries, fields, and units while appending a next-visit decision. Closing and reopening returned the complete continued note. Plan-note Undo grouped the observed sequence one character per step: ten Undo presses did not remove the appended sentence, while Redo restored those ten characters. An attempted initial-value adjustment did not improve this behavior and was reverted before freezing. See `raw/plan-native-undo-redo.json`, `raw/final-plan-native-undo-redo.json`, and `raw/plan-undo-residual.json`.

Text enlargement was exercised using Skill399's actual all-element font/line-height helper, with root included and excluded as separate methods. Program pages had zero font and appearance mismatches and no horizontal document overflow. The viewer's font measurements also matched, but actual screenshots showed viewport clipping. The layout result is failed despite the helper's font-completeness result.

Native Chrome zoom used a headed browser with **viewport:null** and actual X11 Ctrl+0 followed by five Ctrl+plus presses. Measured CSS viewport width changed **1440 → 720**, height **913 → 456**, and DPR **1 → 2**, while the outer browser remained 1440×1000. The complete continued plan note was still reachable and matched. This was native browser zoom, separately recorded from viewport emulation and text enlargement.

The phone-width work used desktop Chromium viewport emulation. Physical phone keyboards and touch pinch gestures were not exercised.

## Cold offline return

The entire main browser was closed and its server stopped normally. A request to that origin failed. The same profile then reopened with offline networking enabled before its first navigation. The app reported navigator.onLine=false.

The continued plan draft returned exactly and accepted another meaningful planning note. Five different original image payloads were opened offline at original size: two 1440×900 images and three 1200×800 images. The six media entries include one duplicated image payload. The complete cold output retained 365 records, 6 media entries, and 12 drafts.

Evidence: `raw/cold-offline-complete-work.json`, `31/32/33/34-*` screenshots, and `native/cold-offline-complete.atlas`.

## Two genuinely empty recipients

A and B began with absent server-state and browser-profile directories. Each exported a native backup showing **0 records / 0 media / 0 drafts** before import. Both received the identical complete cold-offline output. Each read the complete continued plan note, added a different next-visit handoff, and continued the existing workout note.

The first immediate-reload attempt after pressing Save notes reopened the typed text from a retained pending draft. Complete native comparison revealed that the saved record still held the previous note. Those first native outputs and comparisons are retained. Each same recipient was reopened, the recovered note was saved again, and the test waited for the form to close before reloading. The settled native outputs then contained the intended saved record and returned to 12 original drafts.

Final files:

| Native file | Records | Media entries | Plan drafts | Session-note drafts |
|---|---:|---:|---:|---:|
| pre-cold-complete.atlas | 365 | 6 | 3 | 9 |
| cold-offline-complete.atlas | 365 | 6 | 3 | 9 |
| recipient-a-settled-final-complete.atlas | 365 | 6 | 3 | 9 |
| recipient-b-settled-final-complete.atlas | 365 | 6 | 3 | 9 |

The two `recipient-*-empty-before-import.atlas` files preserve the empty state. The initial `recipient-*-final-complete.atlas` files preserve the first pending-save outcome and contain 13 drafts. Use the explicitly named **settled-final** files for the final committed continuation.

## Complete data comparison

The four final outputs above were compared to the complete original input using actual structured values and direct byte comparisons.

- All 365 original record IDs remain.
- 364 records' data are unchanged.
- One existing session's note contains only the expected intentional continuation.
- There are zero unexpected record-data changes.
- All six original media asset records and their references remain.
- All five distinct original binary payloads occur byte-for-byte in every final output.
- All three plan drafts retain their original entries and units. Only the continued Wednesday draft's note changes as intended.
- All nine original session-note draft texts remain exact.
- The cold and both recipient plan notes contain their respective complete continuation, without replacing the earlier paragraphs.

Authoritative full comparison: `raw/full-native-comparisons.json`. Initial recipient mismatch results: `raw/first-native-comparisons.json`.

## Remaining product work

1. **Viewer at 320px with 200% text.** Actual screenshots show the toolbar and image area extending past the visible width; download/close can be clipped. `isVisible()` and correct font enlargement did not establish viewport containment. See `44-viewer-200-*`, `46-viewer-clipping-*`, and `raw/viewer-large-text-viewport-clipping.json`. The frozen candidate retains this failure for the next refinement.
2. **Plan note native Undo granularity.** The observed input uses one character per Undo step. Full native workout-note editing passes; the plan editor remains awkward for substantial corrections.
3. **Immediate reload during Save notes.** Typed text survived in a pending draft, while the saved record awaited a settled save. The first outputs remain available and the final exports distinguish committed results explicitly.

## Build and retained first failures

Vite builds completed successfully. The TypeScript overlay check covered **1049 files with 0 diagnostics** after correcting its initial working-directory/type-resolution setup. The final candidate reverted the unsuccessful plan-note trial to the already-checked four-change scope.

The complete controller command/result streams retain first failures. These include the initial wrong package path and binary-as-JSON read attempts, a shared-localhost-cookie mistake before browser contexts were isolated, initial CSS specificity and viewer focus-return misses, an initially low-contrast selected-week status, two ambiguous Close locators, the plan Undo trial, and the immediate-reload recipient save results.

No original first failure or native output was overwritten by a claimed pass. Final claims use the specifically identified settled evidence.

## Closeout

Runtime cleanup and the final controller drain are recorded in `CLEANUP.md` and the evidence closeout files. Frozen source, patch, neutral entry, frontend, complete native outputs, original observations, and screenshots remain available.
