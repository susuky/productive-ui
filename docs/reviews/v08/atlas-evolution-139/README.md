# Atlas evolution 139 — native backup after saved offline edits

## Outcome and handoff

The isolated candidate creates an ordinary native `.atlas` backup after a fully closed browser and stopped runtime are restarted offline. The existing native restore UI imported the resulting file into a new empty runtime and account. The transferred dataset contains 43 records, the complete two long notes, all original nine completed sets, plans and relationships, four nonrecord import frames, and three byte-identical image files.

The source is based on integrated131. Five files change. All other 369 copied web source files were compared directly with the actual source and remain byte-identical. The actual source still matches each saved preimage; the new helper is absent from actual. The Atlas134 sealed registration, workload, scores and result documents were not changed.

Handoff paths, relative to `/home/nvidia/ping/productive-ui`:

| Deliverable | Path |
| --- | --- |
| Exact unified patch | `docs/reviews/v08/atlas-evolution-139/candidate.patch` |
| Existing-file preimages | `docs/reviews/v08/atlas-evolution-139/source-before/` |
| All five postimages | `docs/reviews/v08/atlas-evolution-139/source-after/` |
| Complete compiled candidate | `.artifacts/atlas-evolution-139/dist-frozen/` |
| Thin build overlay | `.artifacts/atlas-evolution-139/source/` |
| Evidence and raw native files | `evidence/v08/atlas-evolution-139/` |
| Frozen source/dist inventory | `evidence/v08/atlas-evolution-139/61-freeze-inventory.json` |
| Consolidated measured facts | `evidence/v08/atlas-evolution-139/58-final-facts.json` |

The compiled build includes every generated JavaScript, CSS, service worker and public entry file. Its existing `exercise-media` directory remains a shared read-only symlink to the actual public media directory, as recorded in the inventory. The source overlay shares dependencies and unchanged backend packages. No backend source, actual configuration, actual database or actual service was changed. No git staging, commit or push was performed.

## Implementation

| File | Change |
| --- | --- |
| `apps/web/src/App.tsx` | After successful record/media sync, finish native-cache metadata handling and schedule a needed base refresh. A preparation failure does not turn a successful record sync into a failed sync. |
| `apps/web/src/lib/api.ts` | Observe existing successful API responses. Match local push receipt identities to their pull echoes. Detect genuinely remote records and observed source mutations such as CSV commit or restore. Exclude backup creation/settings from source invalidation. |
| `apps/web/src/lib/offline-backup.ts` | Store one complete native base Blob in the existing per-account repository metadata. Compose a native backup from the cached nonrecord frames, all current local rows including tombstones, and native/media content. |
| `apps/web/src/components/BackupBundles.tsx` | The existing Create button downloads the composed native file while offline. The online and native bridge paths retain the existing flow. The existing status area reports completion. |
| `packages/domain/backup-manifest.ts` | Add a thin browser counterpart of the existing native entry/container writer, using the current native format and serialization primitives. |

The browser snapshot preserves the native header and nonrecord frames, including import batches/rows and source/analysis frames. Export reads `repo.list(undefined, true)`, overlays rows by kind and ID, and emits the established kind/ID order. This includes metadata, full text, revisions, timestamps, relations and deleted rows. It does not derive the export from a visible UI list.

Unchanged media entries reuse the native descriptors and chunks. Newly saved local media enters the same native writer. A deleted media asset retains its tombstone record and contributes no binary entry. Detaching a media link preserves the asset and its binary, matching the existing UI's data semantics.

The native format's existing fields and algorithms remain in use. The candidate adds no alternative digest, fingerprint, checksum scheme, export sidecar or cache-validation framework. The new writer produces the original native container consumed by the unchanged native restore UI.

## Cache freshness and measured cost

The base used in the final cold-offline proof was:

- Native ID: `cebce1e2-ee81-4958-a8d9-95c628f532f7`.
- Native creation time: `2026-12-07T02:11:49.948Z`.
- Source snapshot revision: `51`.
- Downloaded native size: 218,426 bytes.
- Source: a real CSV commit that kept an existing set while adding native import history.

The final offline file overlays every current local row on that base. Nonrecord frames retain the base's source time. The observer reacts to changes visible through the existing browser API and sync responses. A purely server-only change with no observed response or changed synced record leaves the base at its previous source time.

Ordinary local row edits do not require another source snapshot. Their applied push receipts are matched to pull echoes, and the cache cursor advances without a backup job or download. A 2.5-second completion debounce combines needed source updates; it does not schedule recurring backups. An observed source change uses the existing native incremental-storage request with a fresh snapshot, because the backend's unchanged-revision reuse check cannot identify a CSV commit that adds import frames without a new record revision.

Real browser measurements:

| Action | New native backup POSTs | Native download bytes |
| --- | ---: | ---: |
| Ordinary note edit 1 and sync | 0 | 0 |
| Ordinary note edit 2 and sync | 0 | 0 |
| Ordinary note edit 3 and sync | 0 | 0 |
| Saved edit received from another browser | 1 | 216,794 |
| CSV commit: 0 new sets / 1 kept set | 1 | 218,426 |

See `13-three-local-edits-final-cost.json`, `14-remote-edit-source-refresh.json`, `16-csv-source-refresh.json`, `18-preoffline-source-network.json` and `60-source-refresh-cost-by-job.json`. The remote download response arrived during the subsequent note-restoration phase, so the final cost report associates it with its backup ID rather than its response-phase label. Backup requests did not recursively cause source refreshes.

The cache holds one complete native base for the account. A real source refresh still downloads that full native file; unchanged media chunks reuse the existing server storage behavior. No partial-chunk download framework or additional management UI was introduced.

## Real before/after offline proof

The baseline used the exact frozen integrated131 build at `.artifacts/release-integration-131/dist-integrated-actual`. Both baseline and candidate started with the complete Atlas134 native fixture through the existing native UI.

For integrated131, the browser closed, the isolated runtime stopped, a new persistent browser opened at `about:blank` with offline mode already active, and the first navigation succeeded. The third front-squat set changed from 107.5 to 108.75 and survived Save/Reload. Create Backup returned the original sync/conflict gate and downloaded no file, including after a clean reload. Evidence: `06-before-cold-offline-create-failed`, `07-before-clean-reload-create-failed`, and `08-before-offline-result.json`.

The candidate then added real source/media data through ordinary UI operations: one CSV set plus its session/block, two CSV commit histories, and two image attachments. The preoffline native export contained 41 records, two media entries, two batch frames and two import_row frames.

The candidate browser and Playwright process closed, its runtime exited, and ports 24280 and 24281 were confirmed closed. A newly launched persistent browser began at `about:blank`, with offline mode configured before the first navigation. Evidence: `19-candidate-cold-offline-first-navigation` and `22-candidate-cold-offline-lifecycle.json`.

While the candidate runtime remained stopped:

1. A middle-of-note keyboard replacement was exercised with Undo and Redo.
2. The note was saved, its editor closed after completion, and a full reload read the exact 1,792-character text.
3. The third front-squat set was committed at 108.75 and read after reload.
4. The UI detached `workout-to-remove.png` from the session and added `offline-capture.png`.
5. Reload retained the two active attachment links.
6. The same Create Backup button downloaded the complete native file.

The final native file is:

`evidence/v08/atlas-evolution-139/43-text200-1440x960-training-atlas-89bcef17-74c2-433a-beb9-d06b5c1ba56d.atlas`

Its size is 312,489 bytes. The full raw representation is `43-offline-final-native-all-fields.json`; it includes every native field and complete media bytes in base64, with individual binary copies alongside it.

## Fresh native restore and complete raw comparison

A separate empty runtime and new account imported the final offline file through the ordinary native restore UI. The completion screen reported 43 records and 3 attachments. The UI then read both full notes (1,792 and 2,006 characters), all nine completed sets with exact decimal/RPE values, the planned session, and the attached image preview. Evidence: `47-fresh-final-empty-account` through `52-final-transfer-ui-readback.json`.

The resulting native export is:

`evidence/v08/atlas-evolution-139/53-final-transfer-export-training-atlas-008ec8cd-3624-4f07-a655-f324c1ce3e62.atlas`

The primary comparisons recursively inspect every raw field and every array position. They do not normalize values, sort the compared arrays, omit envelope fields or drop binaries:

| Comparison | Raw differences | Evidence |
| --- | ---: | --- |
| Preoffline full native → final offline native | 109 | `55-preoffline-to-final-offline-full-raw-differences.json` |
| Final offline native → fresh runtime native export | 56 | `54-final-native-transfer-full-raw-differences.json` |
| Original Atlas134 native → final fresh runtime export | 534 | `56-original134-to-final-transfer-full-raw-differences.json` |

Added records shift native array indices. `57-record-identity-details.json` supplements the complete raw comparisons with the exact changes to each stable record identity. All original 34 record IDs remain present. Across the final native transfer, the only record-field change is the destination `userId` for each of the 43 records. Every record ID, revision, created/updated/deleted timestamp, field value, relationship and order is preserved.

The 56 transfer differences comprise eight native manifest fields, the header owner, 43 record owner fields, and the following four pre-existing native-importer batch remappings:

| Frame | Original ID | Restored ID |
| --- | --- | --- |
| `batch.id`, source-history.csv | `0fc39e04-4ea9-4615-9d6a-a4f083722295` | `b411c11d-8768-8bc9-a798-7c491915167e` |
| `batch.id`, source-history-repeat.csv | `23ef7749-4fa7-4b41-8c22-dcb86e5b5317` | `f942fc73-986f-8bc8-8ee6-f39cbda4b7bf` |
| First `import_row.batch_id`, row 2 | `0fc39e04-4ea9-4615-9d6a-a4f083722295` | `b411c11d-8768-8bc9-a798-7c491915167e` |
| Second `import_row.batch_id`, row 2 | `23ef7749-4fa7-4b41-8c22-dcb86e5b5317` | `f942fc73-986f-8bc8-8ee6-f39cbda4b7bf` |

Both import rows still reference set `4339e653-075b-404a-b9b8-414b69f850cb`. All other batch and import-row fields, including original CSV text, preview data, row data and timestamps, compare exactly. The unchanged native importer explicitly derives batch IDs from owner, restore request and original batch ID; its read-only source excerpt is `59-existing-native-importer-reference.txt`.

Before import, the four nonrecord frames in the offline export compare exactly with the cached base, including their original IDs and ordering.

### Media and tombstones

| Native asset ID | File | Exact bytes |
| --- | --- | ---: |
| `4d0649bd-3b28-4cc4-9d1e-0c24bd48ca1f` | workout-reference.png | 59,294 |
| `92bd3b49-430c-488d-8320-7226c26a974c` | offline-capture.png | 92,894 |
| `ca639cf6-e90d-491a-b9bf-a2af6f673167` | workout-to-remove.png | 100,359 |

Each original file, offline native binary and restored native binary compares byte-for-byte. The detached attachment's media_link is a tombstone, preserved through export and restore. Its asset remains active and its binary is preserved, matching the actual detach operation. The added offline asset/link are present with their original IDs and timestamps. A focused test separately covers an actual media_asset tombstone: preserve the record and omit the binary.

## Affected UI and true 2× text

The existing backup controls were exercised at 1440×960, 390×844, 320×568 and 390×480. Each case captured before, processing and downloaded states. Evidence prefixes are `43-text200`, `44-text200`, `45-text200` and `46-text200`.

The harness keeps the root at 16px and zoom at 1. It measures every nonroot element's original computed font and finite line height before applying exactly 2×. A child-list observer restores the saved original styles, remeasures, and reapplies the same transformation when interaction mounts new elements. Per-element histories and actual computed values are recorded for every screenshot.

All twelve captures have zero font mismatches and zero finite-line-height mismatches. The newly mounted processing/completion status remains 2×. Document widths are 1425, 375, 305 and 375 respectively, within the viewport widths. All twelve actual screenshots were inspected: Create stays usable, processing is visible, completion text wraps, and the 390×480 result remains readable with ordinary vertical scrolling. No new navigation, secondary row or explanatory label was added.

CPU throttling at 30× made the actual processing state observable; all saved artifacts are ordinary native downloads. The final summary is `42-text200-backup-matrix.json`.

## Validation and retained attempts

Final source verification:

- Typecheck: `typecheck-candidate-4.log`, passed.
- Build: `build-candidate-4.log`, passed.
- Focused tests: `focused-tests-candidate-4.log`, 4/4 passed.
- Exact preimage comparison against actual and preservation of 369 other web sources: `61-freeze-inventory.json`.
- Repository documentation check: `documentation-check.log`, `python3 scripts/check.py` exited 0; historical archived HTML link warnings remain in that log.
- Cleanup: `62-cleanup.json`, all owned browser/runtime processes closed, ports 24280/24281 closed, five profiles and four runtime directories removed, root capacity 76%.

The focused tests cover local push/pull echoes and source refresh distinctions; all original Atlas134 fields and saved edits; real-format source/import/analysis frame preservation; a 1 MiB + 37 byte binary crossing the native chunk boundary; and media asset deletion semantics. The real UI proof covers native restore, real nonrecord frames and actual images.

Retained attempts are listed in `attempts.md`. In particular, an early native file captured a note still in the existing draft store because the harness reloaded before the asynchronous Save had completed. Its failing fresh import and all raw differences remain in evidence. The final proof waits for the editor to close, reloads, and verifies the saved note in the native file before transfer.

The source and build are frozen for integration review. Runtime/profile cleanup and final disk measurements are in `62-cleanup.json`; only the candidate's owned ports, profiles and runtime directories are included.
