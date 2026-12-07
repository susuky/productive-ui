# Ordinary evolution 170 — evidence and replay

## Source and review entry points

Run from `/home/nvidia/ping/productive-ui`. The owner used port 24364 and left shared 19544 / PID 3307356 intact.

| Product | URL under a docs-root server | Baseline |
|---|---|---|
| Stillwork50 | `/studies/stillwork/refinement-50/demo/` | `/demo/` (canonical49 at freeze) |
| Book13 | `/studies/plain-brief-bookshop/refinement-13/` | `/studies/plain-brief-bookshop/refinement-12/` |
| MANRI16 | `/studies/plain-brief-photography/refinement-16/` | `/studies/plain-brief-photography/` (canonical15 at freeze) |

The [manifest](manifest.json) lists every source file and shared asset. [Complete patch](changes.patch), [benchmark](benchmark.json) and [builder handoff](handoff.md) are frozen review inputs. The unchanged 162 review, rubric and intended workload remain in `docs/reviews/v08/ordinary-cold-162/`.

## Complete native seed data

All three native files are the full final server-off exports from the actual 162 review:

- `evidence/v08/ordinary-cold-162/native/stillwork/server-off-offline-final.json`
- `evidence/v08/ordinary-cold-162/native/book/server-off-offline-final.json`
- `evidence/v08/ordinary-cold-162/native/manri/server-off-offline-final.json`

Import through each product's visible native import control. The native scripts do this directly with real file input controls. No storage injection is used. The exact MANRI 114-character failure comes from `ordinary-cold-162/logs/edit-manri-name.json`; the new expected record is `ordinary-evolution-170/logs/manri-original-failure-replay-expected.json`.

## Evidence directory

All following paths are relative to `evidence/v08/ordinary-evolution-170/`.

| Evidence | Location |
|---|---|
| Original source snapshot | `source-before/{stillwork,book,manri}/` |
| Frozen candidate snapshot | `source-after/{stillwork,book,manri}/` |
| All 176 raw screenshots | `screens/` |
| All 85 native JSON/TXT/EML/attachment/receipt files | `native/` |
| Chronological native operations, expected/actual strings | `logs/protocol-events.jsonl` |
| Controlling same-data matrices | `logs/before-*` and `logs/after-v2-*`; all corresponding screenshots retained |
| Intermediate candidate matrix | `logs/after-*` and corresponding screenshots; preserved before Book mobile flex correction |
| All original metadata/config/credits | `logs/metadata-config-credits-preservation.json` |
| First-save/full-reload comparisons | `logs/stillwork-first-save-reload-complete.json`, `book-first-save-reload-complete.json`, `manri-name-114-first-save-reload-complete.json` |
| Full fresh native UI restores | `logs/stillwork-fresh-import-complete.json`, `book-fresh-import-complete.json`, `manri-name-114-fresh-attachment-complete.json` |
| Every original reservation receipt | `logs/after-native-all-receipts.json`, `fresh-import-all-receipts.json` |
| All complete rendered covers | `logs/book-all-original-covers.json`, `book-fresh-all-cover-bytes.json` |
| Three original MANRI archives in all formats | `logs/manri-all-three-original-archives.json` and `brief-*-candidate-mime.json`, `brief-*-fresh-attachment-mime.json` |
| Real MIME attachment and body bytes | `logs/name-114-first-save-full-mime.json`, `name-114-reload-full-mime.json`, `name-114-fresh-attachment-full-mime.json` |
| All six photo bytes | `logs/after-media-all-media.json`, `fresh-media-all-media.json` |
| Native-edit result summary | `logs/native-verification-complete.json`; all retained check totals in review `benchmark.json` |
| Actionable feedback overlap and original-state Undo | `logs/{before,after}-unlink-feedback-*-overlap.json`, `{before,after}-link-undo-full-*.json` |
| Full title native end position | `logs/stillwork-full-title-native-end-390x480-2x.json`, `stillwork-complete-title-native-end.json` |
| Book direct management/search/reserve/focus | `logs/book-direct-management.json`, `book-compact-search-and-category.json`, `book-320-2x-native-reserve.json`, `book-native-focus-return.json` |
| Same full inquiry mobile home geometry | `logs/manri-home-same-full-data-geometry.json` |
| Installed frozen worker assets | `logs/frozen-service-worker-assets.json` |
| Full raw process outputs | `logs/visual-v1-raw.log`, `visual-v2-raw.log`, `native-v1-raw.log`, `native-v2-raw.log`, `native-v3-raw.log`, `edge-v1-raw.log`, `edge-v2-raw.log`, `edge-v3-raw.log`, `repository-check-raw.log`, `server-raw.log` |
| Final owner cleanup | `logs/cleanup-final.json` |

The 114-character name output has JSON 3,880 bytes, TXT 5,058 bytes and EML 12,858 bytes. These are actual native files. The EML attachment matches JSON completely; the plain-text part matches TXT completely. Fresh visible import reproduces the complete formats and reference images.

The first-Save/reload records include complete expected and actual native data. Stillwork and Book use entire parsed native-data comparison, excluding only the export envelope's newly generated exportedAt. MANRI comparisons include full native bytes and restored timestamps.

## Retained failures and successful follow-ups

The original 162 `edit-manri-name.json` is untouched, with its five failed checks and original G3/craft deduction.

New retained editing records total 13 sequences and 104 checks, of which 99 pass and five fail. The five failures are in `logs/edit-book-note-320-2x.json`, a preliminary same-textarea probe following a prior native edit branch and a programmatic empty fill. Full expected/actual strings remain. The complete 1,065-character note was subsequently reopened in a fresh native editor before each font case; `edit-book-note-full-native.json` and `edit-book-note-full-320-2x-fresh.json` pass all eight checks each. There was no product-source change between these native probes.

The completed full-data target set totals 11 sequences and 88 passing checks. It includes Stillwork title/body/body2x, Book full note normal/2x, and MANRI original114-name/purpose/full notes normal/2x.

Other raw failures remain:

- `native-verification-failure.json` / native-v1: narrow Stillwork editor hides the Transfer entry; the export helper now clicks Back to notes first.
- `native-verification-failure-v2.json` / native-v2: preliminary Book native undo branch described above.
- `targeted-controls-failure.json` / edge-v1: old cover-focus assertion after Add rerenders the shelf.
- `targeted-controls-failure-v2.json` / edge-v2: Playwright wait_for_function argument-call error.
- edge-v3 records the real focus behavior after the application frame: opener on unmodified detail close, existing cart button after shelf rerender.

Each follow-up has a different script/output name. Historical failed records were retained. Original 162 server-stopped runs and all failure artifacts remain in their original directories.

## Minimal replay

Use a new output directory to preserve this frozen evidence. Start a dedicated docs server on an available assigned port; the consolidated script uses 24364:

```sh
python3 -m http.server 24364 --bind 127.0.0.1 --directory docs
```

In another owner process:

```sh
/home/nvidia/ping/markword/.venv/bin/python -u .artifacts/ordinary-evolution-170/replay.py evidence/v08/ordinary-evolution-170-rerun
```

The script refuses an already-existing output directory. It imports the original full fixtures, executes native editing and first Save/reload, downloads all real formats and receipts, checks all original covers/media, restores into a fresh browser profile and removes only its newly created runtime directory. It uses the existing Python Playwright installation and system Chrome. Source and dependencies are shared; no repository or node_modules copy is needed.

`replay.py` consolidates the successful native actions from the executed v1/v2/v3 scripts. Its syntax was parsed after consolidation; the full consolidated sequence was not run a second time. The individual controlling operations and complete comparisons have already run, with their raw outputs listed above.

The visual and targeted historical scripts are retained at `.artifacts/ordinary-evolution-170/`:

| Script | Recorded purpose |
|---|---|
| `build.py` | Original thin frozen-source creation; guards existing paths. |
| `harness.py` | Native editor tests and head-only font stylesheet helpers from the 162 harness. |
| `visual_replay_v1.py` | Before and initial candidate matrices. |
| `visual_replay_v2.py` | Final after-v2 candidate matrices after the Book mobile CSS correction. |
| `visual_replay_v3.py` | Native helpers with the narrow Stillwork export navigation correction. |
| `native_replay_v1.py` | First actual native run, retaining its hidden-entry failure. |
| `native_replay_v2.py` | Continuation, retaining preliminary Book Undo-branch failures. |
| `native_replay_v3.py` | Full-note fresh-editor continuation, all MANRI full strings/formats and fresh UI imports. |
| `edge_replay_v1.py`, `edge_replay_v2.py`, `edge_replay_v3.py` | Feedback/Undo and existing Book controls, with original failures and corrected focus observations. |
| `final_observations.py` | Same-complete-data MANRI mobile home geometry. |
| `freeze.py` | Full source snapshots, source delta, metadata comparison, benchmark and manifest. |
| `replay.py` | Consolidated native reproduction into a newly named output directory. |

To repeat a historical visual script, copy its output naming to a new owner evidence directory before running it. Existing before/after evidence must remain unchanged. The benchmark links the actual controlling per-node coverage and geometry records.

The doubled-font mechanism appends a temporary stylesheet to head only: root font16px, zoom1, each captured target font and finite line-height doubled. It does not replace app-owned DOM, mutate application state or attach MutationObservers.

## Persistence scope and cleanup

No persistence schema, storage key, native record mapping, save/import transaction, receipt body or MIME body changed. The 162 complete cold-server-off chain is retained. This refinement repeated complete native save/reload/output and fresh UI import, plus installed new frozen worker assets; it did not rerun the entire unchanged cold chain.

On completion the owner server was stopped, all owner ports24364–24367 were closed, nine owned profiles and Python cache were deleted, and no owned Chrome remained. Shared19544/PID3307356 stayed alive. Disk use was76%, below80%. The cleanup record includes exact process/port observations and retained native/screenshot counts.
