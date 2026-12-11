# Atlas 516 — Keep completion context clear

Frozen Atlas 516 resolves three concrete observations from independent review 515 on Atlas 514: the date of the next active workout, the return destination of a completed record opened from Today, and the meaning of a per-hand weight column. The changes occupy the existing progress label, session links and weight column.

The same original native workspace was restored into separate empty recipients. Both versions completed the remaining Bench Press and Dumbbell Incline Row sets, finished the workout, returned to Today, reloaded normally and reopened the saved record. Complete native exports, control values and media bytes passed comparison. [Matched journey](../../../../evidence/v08/atlas-context-516/MATCHED-CONTEXT.json) · [Complete native comparison](../../../../evidence/v08/atlas-context-516/08-NATIVE-EXPORT-COMPARISON.json)

## Observed results

| Surface and native state | Frozen 514 | Frozen 516 |
| --- | --- | --- |
| Today after Finish and normal reload, 390 and 320 px | The next active workout has no visible session date. | Its original 2026-12-09 date appears in the existing progress area; Today remains 2026-12-10. The same active record remains selected. |
| Today log → completed record → Back | Back to list opens `#/train?view=history`. | Back to Today opens `#/overview`. |
| Workouts → the same completed record → Back | Existing list-return behavior. | Native operation confirms Back to list still opens `#/train?view=history`. |
| Completed per-hand Row column at 1440, 390 and 320 px | `kg` | `kg/hand`; Bench Press total weight remains `kg`. |
| Traditional Chinese / Japanese at 320 px | The existing unit-only behavior. | The shared Row column reads `kg/單手` / `kg/片手`; complete control values remain equal. |
| Fresh original Today, before any Log | Original 3/5 workout, Bench Press 40.5 kg × 8. | The same state and original photos; no duplicate date for the same-day session. |

The English date occupies a 62.44 × 14 px inline box. At 320 px the hero height stays 175.67 px; at 390 px its height changes from 159.06 to 168.78 px as the existing progress label wraps naturally. No independent description row was added. All measured 320 and 390 states have zero horizontal overflow. [Geometry](../../../../evidence/v08/atlas-context-516/MATCHED-CONTEXT.json) · [Three locales](../../../../evidence/v08/atlas-context-516/10-LOCALIZED-CONTEXT.json)

## Two source owners

**TodayOverview.tsx** adds the stored active-session date to the existing set-count label when it differs from Today. It uses the selected locale and a UTC calendar-date anchor, following the product's existing date-formatting convention. Session selection, ordering and persistence remain unchanged.

All seven direct Today-to-existing-session paths now carry the existing `returnTo=%2Foverview` parameter. This includes the log's Training branch, the completed hero's View action, the conditional workout-title link, and both recovery-context links. The active title and Continue action already used this parameter; Continue retains its next-block target. Recent non-active entries retain their Journal route; Workouts keeps its list return; new-workout creation keeps its existing route. The unchanged Training handler supplies the localized Back to Today action. [Owner](public/atlas/apps/web/src/components/TodayOverview.tsx) · [Adjacent route receipt](../../../../evidence/v08/atlas-context-516/11-SOURCE-AND-PHOTOS.json)

**SetLogger.tsx** adds the existing localized per-hand suffix to the shared weight header and its narrow row-label fallback. The effective exercise comes from the existing `exercisePerformanceContext(definition.data, block.data)`, so the label follows the recorded performance snapshot. Total weight keeps its configured unit. Input names, values, calculations and native handlers are unchanged. [Owner](public/atlas/apps/web/src/components/SetLogger.tsx)

## Complete native journey and preservation

Both recipients restore 409 records, seven media files and 11 drafts from the same original workspace. The native journey records Bench Press **41.5 kg × 7, RPE 8.5** and Row **18.5 kg/hand × 9, RPE 8**, changing progress from 3/5 to 4/5 to 5/5. Finish, Back to Today, normal reload, completed-record reopening and Back were all operated in the UI. Finish remains visible at y156.39–200.39 px in the 390 px workflow. [Matched controls](../../../../evidence/v08/atlas-context-516/06-MATCHED-NATIVE.json)

The comparisons cover complete values:

- All 37 initial and 33 reopened native controls match across versions.
- All five complete saved set payloads match, and the original completed session's date survives reload.
- The next active session has the same identity and complete data in both versions.
- All 409 original record identities and creation times remain. All 24 original session dates remain.
- Exactly the intended session and two sets change. The other 406 whole records remain equal after explicit recipient-owner mapping; the three previously recorded sets retain their complete original records and raw data.
- All 11 complete draft values, their keys and order, and the complete archive header remain equal after owner mapping.
- All seven media identities, metadata and full byte sequences remain equal. Each native export is 710,923 bytes.

Only account ownership fields and owner-bearing draft keys are mapped between recipients. No other field is normalized. [Native comparison detail](NATIVE-CHECKS.md) · [Native Save receipt](../../../../evidence/v08/atlas-context-516/07-NATIVE-EXPORT-SAVED.json) · [Complete export comparison](../../../../evidence/v08/atlas-context-516/08-NATIVE-EXPORT-COMPARISON.json)

The locale checks use a separate empty recipient restored through the native UI from the candidate's completed backup. Switching its display preference to Traditional Chinese and Japanese preserves all 33 control values. Its single display-preference record is the only record changed by that check; both main recipients remain untouched. [Locale receipt](../../../../evidence/v08/atlas-context-516/10-LOCALIZED-CONTEXT.json)

## Build, reconstruction and runtime closure

Normal TypeScript checking and the production Vite build both exit 0. The candidate freezes at **2026-12-10 22:11:53.253 UTC**. Its source contains 1,476 regular files: two changed owners and 1,474 byte-identical files. The public preparation helper reconstructs the complete source with equal file lists and direct bytes. The inherited `apps/web/public/exercise-media` link retains its existing asset directory. Both observed exercise photos load at 384 × 384; their built bytes equal the baseline. [Build](../../../../evidence/v08/atlas-context-516/03-BUILD.json) · [Source map](SOURCE-MAP.json) · [Replay](../../../../evidence/v08/atlas-context-516/SOURCE-REPLAY.json) · [Photos](../../../../evidence/v08/atlas-context-516/11-SOURCE-AND-PHOTOS.json)

The owned controller exits 0 and its complete output is drained. At 22:12:41.085 UTC all 26 owned child groups are gone, all three browser contexts are closed, ports 30680–30689 are closed, and display X166 is absent. [Closure](../../../../evidence/v08/atlas-context-516/CONTROLLER-CLOSE.json)

## Review association and method

Independent reviewer 515 evaluated **frozen Atlas 514**: desktop first look 8.5 / try 9.0; phone first look 8.0 / try 8.5; daily use 8.5 / Yes; world-class 8.0 / No. Those judgments remain attached to 514. This author package assigns no independent score to 516. Frozen 516 was handed to a fresh independent reviewer after source replay completed.

This work applies shipping Skill 496's [refinement method](../../../../skills/productive-ui/references/refinement.md): inspect the actual entry → work → saved result → return journey, keep units and dates with their values, and check adjacent navigation from the same owner. Its [interaction method](../../../../skills/productive-ui/references/interaction.md) supplies the existing-route and locale-aware context checks. The shipping skill is unchanged.

The initial owner-path mistake, the first candidate OS Save click that left its existing dialog open, and the initial Settings href mismatch are retained in [First failures](FIRST-FAILURES.md). They led to corrected observation or continuation of the same operation; no product change was made for them.

[Reproduce](REPRODUCE.md) · [Matched pairs](MATCHED-PAIRS.json) · [Fresh primary comparison](PRIMARY-COMPARISON.json) · [Exact public scope](PUBLIC-MANIFEST.json)
