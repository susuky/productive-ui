# Training Atlas 488 — scheduled work appears in its current week

## Result

Frozen 488 groups a dated program's sessions by their current scheduled date. When the existing Saturday session is moved from 5 December to 19 December, it appears in Week 3 and leaves Week 1. The program overview's draft preview uses the same date-based grouping.

The change affects **three presentation owners** in the complete **1,476-file source**. The other **1,473 files are identical** to frozen 484. The native reschedule writer, record schemas, original program data and original plan versions are preserved.

## Same complete work, same native action

Both frozen 484 and 488 started in independently empty states and restored the complete original 441 workspace: **409 records, seven files and eleven drafts**. The operated plan is `8398e13c-7fcc-4a80-ab07-9780fe2eafbe`, whose persisted name is **Saturday — Mixed C**.

The author used the native reschedule dialog to move that plan from **2026-12-05 to 2026-12-19**, with following-session shifting disabled, then reloaded normally. Six strict pairs cover Week 1 and Week 3 at 1440, 390 and 320 px:

| View | Frozen 484 | Frozen 488 |
| --- | --- | --- |
| Week 1, all three widths | Moved session remains once | Moved session absent |
| Week 3, all three widths | Moved session absent | Moved session appears once on 19 December |

Every recorded pair has zero document-level horizontal overflow. The [native comparison](../../../../evidence/v08/atlas-schedule-488/03-native-reschedule-comparison.json) retains complete session observations and all twelve original frames.

The original draft was reopened after the move. Its complete **2,264-character** note remained exact. The [resumed draft frame](../../../../evidence/v08/atlas-schedule-488/frames/a-resumed-plan-320.png) records that continuation.

## Complete data preservation

The [full data comparison](../../../../evidence/v08/atlas-schedule-488/04-complete-data-preservation.json) accounts for every original record on both sides. **408 complete record data payloads are unchanged.** The sole intentional data change is the named plan's `schedule[0].date`, from 5 to 19 December.

All original program data and all **26 original plan-version data payloads** remain equal. The complete post-action record data in the before and after sources is equal. The visible grouping therefore changes while both sources contain the same resulting work.

## Exact source and replay

The three owners are:

- `apps/web/src/lib/program-library.ts`
- `apps/web/src/components/TrainingProgram.tsx`
- `apps/web/src/pages/PlanLibrary.tsx`

Normal TypeScript and Vite builds exited **0**. The public helper then applied those three published replacements over complete frozen 484 into a new directory; **all 1,476 reconstructed files matched directly**. [Build result](../../../../evidence/v08/atlas-schedule-488/01-builds.json) · [Executed source replay](../../../../evidence/v08/atlas-schedule-488/SOURCE-REPLAY.json) · [Source map](SOURCE-MAP.json).

## Current product frames

Eight separate frames show the actual frozen 488 application: Today at 1440/390, plus the original plan draft and completed restore at 1440/390/320. Today retains the unfinished **3/5-set** workout, **Continue workout**, and next Bench Press **40.5 kg × 8**. The plan retains its original 2,264-character note; restore shows 409 records, seven files and eleven drafts.

These current frames follow the explicitly recorded one-field reschedule. [PRIMARY-FRAMES.json](../../../../evidence/v08/atlas-schedule-488/PRIMARY-FRAMES.json) records every source, viewport and image. [MATCHED-PAIRS.json](MATCHED-PAIRS.json) distinguishes the six strict post-action pairs from the current frames.

## Independent review association

The author assigns no independent product score. Reviewer 487 operates this exact 488 source under its separately sealed reports. Reviewer 483's original first response and actual product scores belong to 480. Frozen 484 and its save/continuation evidence remain available as the preceding source.

[First failures](FIRST-FAILURES.md) · [Reproduce](REPRODUCE.md) · [Exact public manifest](PUBLIC-MANIFEST.json).
