# Phase 1 evidence index — atlas-cold-161

The evidence belongs to the frozen build reviewed in [phase1-report.md](phase1-report.md). The [preregistration](preregistration.md) is unchanged. Full raw before/after values are retained; this index provides entry points.

## Native archives that can be replayed directly

Use an empty isolated account, open Data and settings → Import and backup → Restore from complete backup, select the archive and choose Confirm or resume restore. The UI previews 98 records and 2 attachments. Both principal files were independently restored through those native controls.

| File | Meaning | Native bytes |
|---|---|---:|
| [online-complete-current.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/online-complete-current.atlas) | Complete authored 98-record dataset, including the saved 77.5 middle-set correction and seven-minute note correction, before offline follow-up | 119703 |
| [offline-complete.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas) | Latest complete original dataset: adds the offline correction to 7 final overhead-press reps and the train-ride note; created with all servers stopped | 119736 |
| [fresh-restored-complete.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/fresh-restored-complete.atlas) | Online archive restored into the first empty account and natively re-exported | 119702 |
| [offline-fresh-restored-complete.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/offline-fresh-restored-complete.atlas) | Offline archive restored into another empty runtime/account and natively re-exported | 119875 |
| [online-training.csv](../../../../evidence/v08/atlas-cold-161/native-exports/online-training.csv) | Offered Strength Level CSV, 48 actual set rows | 2658 |
| [csv-fresh-reexport.csv](../../../../evidence/v08/atlas-cold-161/native-exports/csv-fresh-reexport.csv) | Native CSV round trip, byte-identical to the previous file | 2658 |
| [csv-fresh-complete.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/csv-fresh-complete.atlas) | Full native state of the CSV import account, including import metadata | See artifact inventory |

The earlier [online-complete.atlas](../../../../evidence/v08/atlas-cold-161/native-exports/online-complete.atlas) is a preserved **58-record older ready backup** selected while the 98-record backup was still visibly Queued. It is not the baseline for the complete round-trip conclusions.

## Every raw difference

| Comparison | Record-stream differences | Complete bundle-header differences |
|---|---|---|
| Current original → fresh complete restore | [99 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/online-to-fresh-records-EVERY-raw-difference.json) | [9 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/online-to-fresh-header-EVERY-raw-difference.json) |
| Original → offline follow-up | [6 intended edit paths, full old/new note](../../../../evidence/v08/atlas-cold-161/raw/online-to-offline-EVERY-raw-record-difference.json) | [12 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/online-to-offline-EVERY-raw-header-difference.json) |
| Offline archive → fresh complete restore | [99 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/offline-to-fresh-EVERY-raw-record-difference.json) | [10 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/offline-to-fresh-EVERY-raw-header-difference.json) |
| Original → CSV-restored product | [1999 differences, complete added/removed data and import metadata](../../../../evidence/v08/atlas-cold-161/raw/original-to-csv-restored-EVERY-raw-record-difference.json) | [16 paths, full values](../../../../evidence/v08/atlas-cold-161/raw/original-to-csv-restored-EVERY-raw-header-difference.json) |
| Exported CSV rows → re-exported CSV rows | [Zero differences](../../../../evidence/v08/atlas-cold-161/raw/csv-roundtrip-EVERY-raw-row-difference.json) | The two complete CSV files are byte-identical |

Each complete-restore record comparison includes the stream header and every envelope field. Its 99 differences are one ownerId and 98 userId changes to the destination account. IDs, ordering, revisions, createdAt, updatedAt, deletedAt and data objects have no other differences.

All native bundle metadata fields, including the product's existing checksum fields, remain in the before/after files. No new digest was calculated. Complete media equality used direct byte-array comparison.

## Complete native records and media

- [Original records, every field](../../../../evidence/v08/atlas-cold-161/raw/online-native-records-all-fields.json)
- [Original native bundle header, every field](../../../../evidence/v08/atlas-cold-161/raw/online-current-bundle-header.json)
- [First complete restore records, every field](../../../../evidence/v08/atlas-cold-161/raw/fresh-native-records-all-fields.json)
- [Offline complete records, every field](../../../../evidence/v08/atlas-cold-161/raw/offline-complete-records-all-fields.json)
- [Offline fresh restore records, every field](../../../../evidence/v08/atlas-cold-161/raw/offline-fresh-restored-records-all-fields.json)
- [CSV product records and import metadata, every field](../../../../evidence/v08/atlas-cold-161/raw/csv-fresh-complete-records-all-fields.json)
- [CSV line-count correction: 78 records, 1 batch, 48 import rows](../../../../evidence/v08/atlas-cold-161/raw/csv-roundtrip-line-count-correction.json)
- [All authored sessions and position-ordered blocks, every field](../../../../evidence/v08/atlas-cold-161/raw/authored-session-order-all-fields.json)
- [Original PNG](../../../../evidence/v08/atlas-cold-161/original-media/lower-technique.png), 12834 bytes.
- [Original JPEG](../../../../evidence/v08/atlas-cold-161/original-media/upper-tempo.jpg), 17346 bytes.
- [Original intended workload](../../../../evidence/v08/atlas-cold-161/intended-workload.json)

The authoritative extraction of the current original uses online-current-framed-part-0.jsonl, -1.bin and -2.bin. The earlier online-current-part-* files preserve an unsuccessful unframed decoding attempt and are not used for data conclusions. Original .atlas files always remain intact.

## Meaningful native operations

| Operation | Raw evidence |
|---|---|
| Middle-of-note selection, Undo, Redo | [Original/changed/undo/redo strings](../../../../evidence/v08/atlas-cold-161/raw/note-middle-undo-redo-values.json) |
| Later note reopening | [Exact note equality](../../../../evidence/v08/atlas-cold-161/raw/sustained-note-reloaded-equality.json) |
| Middle set keyboard edit and pending reload | [Exact values at each stage](../../../../evidence/v08/atlas-cold-161/raw/middle-set-keyboard-values-reload.json) |
| Explicit set Save and reload | [Committed value and state](../../../../evidence/v08/atlas-cold-161/raw/middle-set-explicit-save-reload.json) |
| Plan draft close/reopen | [Every native field before/after](../../../../evidence/v08/atlas-cold-161/raw/plan-draft-close-restore.json) |
| Date retrieval | [November 24 calendar result](../../../../evidence/v08/atlas-cold-161/raw/calendar-found-nov24.json) |
| Following-week comparison | [Native values](../../../../evidence/v08/atlas-cold-161/raw/native-following-week-squat-values.json), [expanded previous sets](../../../../evidence/v08/atlas-cold-161/raw/following-week-native-comparison-expanded-text.json) |
| Full process/server shutdown before offline | [Chrome and port preconditions](../../../../evidence/v08/atlas-cold-161/raw/whole-browser-offline-preconditions.json) |
| New browser about:blank, offline before first navigation | [Original request/result](../../../../evidence/v08/atlas-cold-161/raw/request-094-whole-browser-offline-first-navigation.json) |
| Offline native Save/reload | [Full old/new/reloaded note and set](../../../../evidence/v08/atlas-cold-161/raw/offline-native-edit-save-reload.json) |
| Offline export fresh restore readback | [Native 7 reps and exact note](../../../../evidence/v08/atlas-cold-161/raw/offline-fresh-restored-native-values.json) |
| Offline original bytes and six raw edits | [Native archive inspection result](../../../../evidence/v08/atlas-cold-161/raw/request-098-offline-complete-byte-and-record-check.json) |
| Complete restore byte checks | [Online summary](../../../../evidence/v08/atlas-cold-161/raw/online-to-fresh-roundtrip-summary.json), [offline summary](../../../../evidence/v08/atlas-cold-161/raw/offline-to-fresh-roundtrip-summary.json) |
| CSV exact round trip | [48 rows and byte equality](../../../../evidence/v08/atlas-cold-161/raw/request-105-csv-roundtrip-export-start.json) |

## Display coverage and viewed images

The [authoritative 56-cell coverage](../../../../evidence/v08/atlas-cold-161/raw/authoritative-56-cell-coverage.json) links each screenshot to its actual font/line-height measurement. The [full typography audit](../../../../evidence/v08/atlas-cold-161/raw/coverage-and-actual-typography-audit.json) also retains the superseded first run. The [native image viewing ledger](../../../../evidence/v08/atlas-cold-161/raw/native-images-viewed-for-claims.json) identifies the 82 viewed images used to support claims.

| Surface | Matrix |
|---|---|
| Fresh empty state | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/fresh-empty-stable-matrix.json) |
| New workout form | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/request-006-new-form-matrix.json) |
| Filled plan-session form | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/plan-form-filled-matrix.json) |
| Populated plan calendar | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/populated-calendar-matrix.json) |
| Populated workout | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/populated-workout-matrix.json) |
| Reuse menu | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/reuse-menu-matrix.json) |
| Sustained note editor | [8 cells](../../../../evidence/v08/atlas-cold-161/raw/sustained-note-form-matrix.json) |

### Direct images for scored visual findings

- F01: [390×480 empty, normal](../../../../evidence/v08/atlas-cold-161/screenshots/fresh-empty-stable-390x480-1x.jpg).
- F04: [restored history summary](../../../../evidence/v08/atlas-cold-161/screenshots/fresh-restored-six-session-history.jpg), [actual November 24 routine](../../../../evidence/v08/atlas-cold-161/screenshots/populated-workout-1440x960-1x.jpg).
- F05: [freshly mounted 390×480 2× Reuse](../../../../evidence/v08/atlas-cold-161/screenshots/reuse-menu-fresh-mounted-390x480-2x.jpg), [exact menu/button rectangles](../../../../evidence/v08/atlas-cold-161/raw/request-075-fresh-mounted-menu-narrow.json), [desktop 2× overflow](../../../../evidence/v08/atlas-cold-161/screenshots/reuse-menu-1440x960-2x.jpg).
- F06: [desktop 2× collisions](../../../../evidence/v08/atlas-cold-161/screenshots/fresh-empty-stable-1440x960-2x.jpg), [320×568 2×](../../../../evidence/v08/atlas-cold-161/screenshots/fresh-empty-stable-320x568-2x.jpg).
- F07: [320×568 populated workout 2×](../../../../evidence/v08/atlas-cold-161/screenshots/populated-workout-320x568-2x.jpg).
- F08: [390×480 plan calendar normal](../../../../evidence/v08/atlas-cold-161/screenshots/populated-calendar-390x480-1x.jpg), [2×](../../../../evidence/v08/atlas-cold-161/screenshots/populated-calendar-390x480-2x.jpg).
- Short-form reachable save: [390×480 2× plan save](../../../../evidence/v08/atlas-cold-161/screenshots/plan-save-short-large.jpg).
- Backup selection timing: [new job Queued, older backup Ready](../../../../evidence/v08/atlas-cold-161/screenshots/online-backup-created.jpg).
- Whole-browser offline first load: [populated Today](../../../../evidence/v08/atlas-cold-161/screenshots/offline-whole-browser-first-navigation.jpg).
- Offline follow-up preserved through fresh restore: [full note](../../../../evidence/v08/atlas-cold-161/screenshots/offline-fresh-restored-note.jpg).

F02 and F03 rely on captured native input/search text and operation records; their claims do not depend on an unviewed image. F09 is recorded in native UI text and the viewed creation screens.

## Failure retention and cleanup

- [Complete chronological managed-driver events](../../../../evidence/v08/atlas-cold-161/driver-events.jsonl)
- [All seven driver exceptions, including tracebacks](../../../../evidence/v08/atlas-cold-161/raw/all-driver-errors-preserved.json)
- [Failure ledger and interpretation](failure-ledger.md)
- [Original cleanup record before final comparison](../../../../evidence/v08/atlas-cold-161/raw/owned-cleanup-before-driver-drain.json)
- [Final owned Chrome/port/disk check](../../../../evidence/v08/atlas-cold-161/raw/owned-cleanup-final.json)
- [Preserved native runtime data](../../../../evidence/v08/atlas-cold-161/owned-runtime-data/)
- [Complete file inventory with bytes, no digests](../../../../evidence/v08/atlas-cold-161/artifact-inventory.json)
- [Final managed-driver completion](driver-completion.md)

The completed score is in [phase1-verdict.json](phase1-verdict.json). The review remains sealed before any separately assigned Phase 2.

## Raw serialization completeness

The [record-stream byte and object-key-order audit](../../../../evidence/v08/atlas-cold-161/raw/complete-roundtrip-raw-serialization-and-key-order.json) found zero object-key-order differences. Applying exactly the already enumerated 99 owner-field changes makes each original record stream byte-identical to its corresponding full-restore stream. No field was omitted from the recursive differences.
