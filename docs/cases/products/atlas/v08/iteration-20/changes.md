# Atlas iteration-20 — preserve unrecorded work

## Changes

The reviewed Save path promoted new draft sets to completed and skipped persistent updates to existing planned rows. The fix saves entered planned values as planned and makes returning a recorded row to planned a direct action inside the existing result menu.

Only these real application/test paths changed relative to the captured dirty baseline:

- `apps/web/src/components/SetLogger.tsx`
- `apps/web/src/pages/Training.tsx`
- `tests/training-save-planned.test.ts`
- `tests/setlogger-recording.test.ts`
- `tests/training-batch-entry.test.ts`

### SetLogger

`setData` now accepts the existing Save options. Whole-workout Save writes new and existing planned rows with `status: planned`; explicit Record retains completed/failed/partial semantics. Edited planned rows enter the batch and fallback paths. Blank required metrics in a plan can be saved while Record still validates its required input.

The existing input metadata retains a selected future partial/failed result on the editing device, alongside the synchronized planned metrics. This uses the already present draft mechanism.

`unrecordSet` writes the current entered data to the same set ID with planned state, using the existing write/record-intent handling. It keeps metrics, effort, note, tags, position, original row fields and prescription metadata. A later Record works again and unrecord does not start a rest timer.

The result select adds “還原為未記錄” only for previously recorded rows. It remains within the existing edit panel. Saved new plans no longer render a duplicate local-draft row while the commit acknowledgement is pending. Recorded counts continue to include a previously recorded row while its values are being edited.

### Training

Whole-workout Save includes new draft rows when computing the remaining planned count and deciding whether the session stays active. Entry-count changes refresh the header's total so it agrees with exercise totals before Save. Previously recorded rows keep their recorded status until an explicit state transition.

### Tests

The targeted tests assert persistent records, not only restored local inputs. They cover both batch and fallback Save, failed writes, Record/unrecord/re-Record, original plan metadata and notes, incomplete planned values, fresh repository reload, acknowledgement races, recorded statistics, remaining count and immediate editor progress.

## Source and reproduction

- `source-before/`: exact pre-edit dirty workspace copies.
- `source-after/`: final full files for review.
- `iteration-20.patch`: only this iteration's delta relative to source-before.
- `dirty-baseline.txt` and `dirty-after.txt`: status snapshots.
- `verification.md`: actual operations, results and retained failures.
- `fixture-setup.md` and `fixture-data/`: neutral setup for a new independent reviewer.
- `staging-paths.json`: explicit ownership paths.

The immutable release build is `/tmp/atlas-v08/dist-iteration20-release`. The normal frontend is deployed to the existing backend on http://127.0.0.1:3001/ after the implementation freeze. Deployment details are recorded separately.

No revised score is issued by the implementing reviewer. The independent first verdict remains 83/100.
