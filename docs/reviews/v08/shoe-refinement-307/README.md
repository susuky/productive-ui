# Shoe refinement 307

Completed the compact ticket and enlarged-editor refinement of 履修所. The candidate is frozen in `frozen-source/`; independent review starts at [REVIEWER-START.md](REVIEWER-START.md).

Durable task: `c3bfa08e964d408b92d865be601f848b`

## What changed

The ticket keeps its original paper, green and ochre visual system. The ticket number, progress, previous/next controls and edit entry now share one toolbar on the 320-pixel phone. Shoe identity, customer and telephone remain together. Pickup and payment occupy a compact existing fact region. Each original photo has one entry in the identity area, with the original-file viewer and download intact.

The editor identifies the ticket once. Its existing header now includes a native disclosure for 放棄修改 and 取消維修. The footer contains the draft/save state and Save. Full repair and customer-note textareas grow with their content; the field area is the single content scroller. The complete original prose, draft values, records, histories and media remain present.

The service-worker cache name advances to `shoebench-307-v1`. The existing 297 browser installation was updated on the same owned origin, closed completely, reopened offline, and used for another saved correction.

## Measured composition

The before and after captures use the full original native workspace, the same selected ticket, viewport, text scale, scroll state and DPR. The original import is 5,635,562 bytes; both before and after native exports equal it completely.

### Reading

| CSS viewport | Before: first repair text y | After: first repair text y | Earlier |
| --- | ---: | ---: | ---: |
| 1440 × 1000 | 431.2 px | 402.2 px | 29.0 px |
| 390 × 844 | 439.7 px | 393.3 px | 46.5 px |
| 320 × 844 | 489.5 px | 392.1 px | 97.5 px |
| 320 × 568 | 489.5 px | 392.1 px | 97.5 px |

At 320 × 568, the complete original repair text block remains 308 pixels high, with the same 16-pixel text, 28-pixel line height and 281-pixel content width. The new first frame visibly includes the 4-centimetre opening, reglue requirement and welt inspection. The original-file image, customer, telephone, pickup, quote and payment facts are still present.

Before: `evidence/v08/shoe-refinement-307/006-before-original-320x568.png`

After: `evidence/v08/shoe-refinement-307/031-after-matched-reading-320x568.png`

### Enlarged editing

At a fixed 320 × 568 CSS viewport, DPR 1 and actual 200% text:

| Region | Before | After |
| --- | ---: | ---: |
| Header height | 120.2 px | 68.2 px |
| Field viewport height | 210.5 px | 390.8 px |
| Footer height | 211.3 px | 83.0 px |
| Content scroll containers | Field area plus two textareas | Field area |

The content viewport gains 180.3 pixels, approximately 86%. Both text-enlargement modes were captured: descendants enlarged with the root fixed at 16 pixels, and all text enlarged with the root at 32 pixels. The fixed CSS viewport and DPR remain unchanged.

Native browser zoom was separately set to 200% in Chrome settings. A 1440 × 1000 browser viewport produced 720 × 500 CSS pixels and DPR 2. The settings screenshots and reading/editor captures are retained.

There are **16 matched state pairs** and **70 native screenshots**, including original first captures and the Chrome zoom-setting screens. Exact rectangles, scroll containers, required control measurements and viewport records are in:

- `evidence/v08/shoe-refinement-307/MATCHED-COMPARISON.json`
- `evidence/v08/shoe-refinement-307/EVIDENCE-INDEX.json`
- Each named `*-geometry.json` file.

## Operated work

The implementation journey used the complete original native import and both complete supplied new-intake files.

| Operation | Observed result |
| --- | --- |
| Original import | All records, pending values, original photos, view and histories equal the original native file. |
| Original downloads | Lin PNG: 1,006,693 bytes; Chou PNG: 1,103,911 bytes. Actual native files equal the original bytes. |
| Long notes at text 200% | Entered a real added paragraph, performed native Undo and Redo, closed, visited a neighbouring ticket, returned, and recovered the complete text. |
| Stage, correction, Undo | Marked ready, changed pickup and recorded payment, then undid the stage. The later pickup and payment remained. |
| Unchanged Save | Complete records and histories remained identical. |
| Edit then revert | Changed payment and restored its original value before closing; saved records, histories and pending business values remained identical. |
| Focus return | Quick payment editor returned to 收款; full editor returned to the pending-edit entry. |
| Cancellation | Opened the reason dialog, returned without cancelling, then actually cancelled with a complete reason and restored the ticket. Cancellation and restore events remained in history; pending work remained complete. |
| New ticket #003 | Entered every supplied field, added the original Lin PNG, retained and resumed its complete draft, saved and immediately exported. Recorded deposit 400, copied the actual notification, recorded notification, received the full 1,280, and recorded pickup. |
| Whole cold/offline | Closed the whole Chrome process and actual server. Reopened with offline set before first navigation. Complete native workspace equalled the pre-close export. |
| Offline correction | Preserved the first interrupted Save result, then completed the saved correction after the editor closed and immediately reloaded. The new pickup and pending long notes persisted. |
| First empty restore | Installed the shell in a new empty profile, proved zero records/drafts, closed Chrome/server, reopened offline before navigation, imported the actual offline file, and exported an exact full match. |
| Genuine work after restore | Entered every supplied field for #004 and original Chou PNG while offline, recorded deposit 500, repair completion, notification, full payment 680, and pickup. |
| Second empty restore | Served the frozen candidate to another empty profile, closed Chrome/server, reopened offline, imported the final native file and exported an exact complete match. Downloaded the original photo again with exact bytes. |
| Final browse | Keyboard return to the list, empty search, full-text search, both original pending drafts and clear/filter/selection continuity worked. The resulting final native export remained byte-for-byte equal. |
| Existing installation update | The original 297 profile loaded the frozen 307 UI on the same origin with exact full original workspace. Whole-cold offline continuation saved a new pickup correction and retained both original drafts. |

The runtime checks record **69 passes and one preserved first failed assertion**. The failed assertion followed navigation before Save completion; its actual native file contains the requested time as a complete pending value. [FAILURES.md](FAILURES.md) gives the sequence, exact evidence and qualified continuation.

The existing rendered audit and independent axe audit reported zero findings in all four retained runs: final reading at 1440 and 320 × 568, and active long editing in both 200% text modes. No page error was recorded. Expected offline/network console output remains in the raw log.

Scoped syntax checks for the changed application and frozen service worker exited 0. The complete journeys ran through the native interface and browser storage.

## Native transfer chain

All downloads used a separately spawned `/usr/bin/google-chrome`, its own profile, CDP connection to the default context, and `Browser.setDownloadBehavior`. Each action has its own directory. The recorded paths came from actual completed `Browser.downloadProgress` events.

The base directory for the following exact relative paths is:

`/home/nvidia/ping/productive-ui/evidence/v08/shoe-refinement-307/downloads/`

| Step | Actual native path | Bytes |
| --- | --- | ---: |
| Complete work before cold close | `065-after-complete-working-before-cold/履修所-2026-12-08.json` | 6,981,865 |
| Whole-cold unchanged workspace | `067-after-cold-offline-unchanged-full-workspace/履修所-2026-12-08.json` | 6,981,865 |
| Completed offline correction | `069-after-offline-correction-after-save-ack/履修所-2026-12-08.json` | 6,981,998 |
| First empty offline restore | `074-after-fresh-one-qualified-full-restore/履修所-2026-12-08.json` | 6,981,998 |
| Genuine new work and final export | `077-after-fresh-one-new-work-final-export/履修所-2026-12-08.json` | 8,456,285 |
| Second empty offline restore | `083-after-fresh-two-final-complete-restore/履修所-2026-12-08.json` | 8,456,285 |
| Final browse and draft checks | `088-after-final-restored-work-after-browsing/履修所-2026-12-08.json` | 8,456,285 |

The last three files have equal complete business data and equal file bytes. The final workspace has **four records, two pending drafts, next number 5, and 21 history entries**. All six original-media copies across records and drafts equal their source PNG bytes.

The empty-workspace exports are `072-after-fresh-one-qualified-empty/` and `081-after-fresh-two-empty-before-final-restore/`, each 160 bytes. These establish empty business state before importing; only the shell had been installed for offline navigation.

The exact native final original-image download is:

`085-after-fresh-two-original-file/chou-canvas-original.png` — 1,103,911 bytes.

All 25 native outputs, original completed event objects, complete raw download events and filenames are indexed in `EVIDENCE-INDEX.json`. The full raw files are `native-download-events.jsonl` and `native-download-results.jsonl`.

## Offline observations

Each accepted offline launch recorded `navigator.onLine: false` at `about:blank` before the first application navigation. After navigation Chrome returned the raw value `true`. Those values are retained exactly.

Every accepted offline branch also closed the actual server and ran a same-page unique request with `cache: "no-store"` and service-worker bypass enabled. All failed with `TypeError: Failed to fetch`. The requests, raw before/after values, server exits and launch arguments are retained in `offline-proof.jsonl`, `process-starts.jsonl`, `process-exits.jsonl` and the action log. Navigator properties were never overridden and offline was never reapplied after navigation to force a value.

## Freeze and scope

The complete original 297 source was copied into `source-before/` and the original nine input files into `reviewer-inputs/`. Byte comparisons confirm those copies retain their original contents.

The frozen 307 source contains six files. Four changed: `app.js`, `index.html`, `styles.css`, and `sw.js`. The complete freeze equals the working candidate bytes.

- [FREEZE.json](FREEZE.json): complete file and input manifest.
- [shoe307-scoped.patch](shoe307-scoped.patch): unified patch against the copied original source.
- [REVIEWER-START.md](REVIEWER-START.md): neutral operational entry.
- [FAILURES.md](FAILURES.md): retained first failures and their resolution.
- `evidence/v08/shoe-refinement-307/FINAL-BUSINESS-COMPARISON.json`: complete final transfer and original-media comparison.
- `.artifacts/shoe-refinement-307/controller.cjs`: native browser/server controller; all issued actions are retained separately.

The work was confined to the 307 candidate, task and evidence directories. The sealed 296 review, frozen 297 source, formal applications and shared task/port resources were untouched.

## Cleanup

All **11 spawned Chrome processes exited 0**. All **six owned server processes exited after SIGTERM**. This includes the mistakenly started Chrome from the rejected fresh-profile collection attempt.

Controller process `5f9e6a39739e4079bd4671a0e62f609b`, OS PID `2024605`, exited **0**, with `has_more: false` and final output cursor **49193**.

All ports 26120–26139 were checked closed on both 127.0.0.1 and ::1. Every owned process PID was absent. The five disposable browser profiles were removed after the final native exports and comparisons; complete native work, evidence, logs, inputs, code and source copies remain.

Exact process exits, stderr paths, port observations and controller completion are in `cleanup.json` and `controller-exit.json`.
