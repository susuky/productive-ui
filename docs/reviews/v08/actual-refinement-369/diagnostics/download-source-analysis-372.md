# Atlas download compatibility review 372

**Decision:** correct the backup status to **Download started**, retain the current native backup bytes and persistence path, and use the existing ordinary UI evidence to track the Chrome 152 compatibility failure. Agent 369 owns the product change.

Reviewed on 2026-12-09 in `/home/nvidia/ping/productive-ui`. Source: `.artifacts/actual-refinement-369/after/atlas-source`. The reviewed `apps/web/src/lib/offline-backup.ts` is identical to the 368 after source. This review performed source, artifact, host-configuration and public-primary-source reads. It created no browser session or download run.

## Recorded behavior

| Existing run | Result | Evidence under `evidence/v08/actual-refinement-369/` |
|---|---|---|
| Chrome **152.0.7977.82**, restarted profile, ordinary text download | 17-byte text file saved | `chrome152-cold/actions.jsonl`, action `tiny-blob-download` |
| Same browser session, ordinary app **Download current backup** | Complete 327,370-byte native backup saved | `chrome152-cold/actions.jsonl`, action `native-backup-warm`; `chrome152-cold/downloads/native-warm.atlas` |
| Whole-browser restart, ordinary app backup | Browser exit **SIGSEGV**, 08:08:22.460 UTC | `chrome152-native-cold/actions.jsonl`; `chrome152-native-cold.stderr.log:33` |
| Later restart, recorded simple-page control using all bytes from that successful backup in a newly constructed memory Blob | Browser exit **SIGTRAP**, 08:15:34.394 UTC | `chrome152-memory/actions.jsonl`; `chrome152-memory.stderr.log:33` |
| CfT 159, ordinary native backup flows | Agent 369 reported repeated completion | Owner's existing comparison; the exact 159 build was not recorded in the action records inspected here |

The two failing actions reached a browser download event and then failed while saving because the browser closed. Their exit signals differ. The app failure happened roughly two seconds after its recorded action began; the memory control roughly one second after its action began. The native-cold stderr also contains `inotify_init() failed: Too many open files (24)`; the memory-control stderr does not contain that message. Both have DBus diagnostics and Crashpad's `tag not found` immediately before exit.

## Application lifecycle findings

All application paths below are relative to the reviewed source directory.

| Area | Exact source | Finding |
|---|---|---|
| Cached backup ownership | `apps/web/src/lib/offline-backup.ts:12–16, 70–94` | The cache contains a Blob, cursor and privacy generation. Preparation reads the temporary OPFS file in bounded chunks into new Blobs, awaits the metadata write, then disposes the temporary file. |
| Persistence and reopening | `packages/storage/repository.ts:92–139`; `apps/web/src/lib/offline-backup.ts:17–30, 183–204` | IndexedDB holds the cached Blob. The preparation WeakMaps are process-local. After reopening, export reads the persisted Blob and converts its chunks into new Blobs. |
| Export construction | `apps/web/src/lib/offline-backup.ts:205–255`; `packages/domain/backup-manifest.ts:111–123` | Export merges current saved rows and unfinished forms into the native container. The final file is a new `application/octet-stream` Blob. |
| Download delivery | `apps/web/src/lib/offline-backup.ts:258–261` | Each invocation creates a fresh object URL, clicks a download anchor, and schedules URL revocation after 60 seconds. The cache stores no object URL. |
| Saved server backup | `apps/web/src/components/BackupBundles.tsx:30–52` | The separate history download streams into a temporary OPFS file, closes it, creates a URL and removes the file after 60 seconds. |
| Media | `apps/web/src/lib/media.ts:114–129`; `apps/web/src/components/MediaAttachments.tsx:78–92`; `apps/web/src/lib/video-local.ts:52–55` | Small cached media is reconstructed from stored chunks; media above 16 MiB uses a persistent account-scoped OPFS file. Attachment downloads create a fresh URL and revoke after 30 seconds; video downloads use 60 seconds. |

**Implication:** the recorded memory-Blob failure makes stale IndexedDB/OPFS references an unsupported explanation for the full set of observed exits. The failure timing also precedes the app's 60-second revocation. Keep the current byte ownership and URL timing; another Blob clone or a longer timer has no supporting observation.

## Confirmed application fix

`apps/web/src/components/BackupBundles.tsx:75–81` calls synchronous `downloadLocalBackup()`, then immediately shows `backupDownloadMessage()`. At review time, `apps/web/src/lib/backup-copy.ts:8–13` said **Downloaded a complete backup …** / **已下載 …**.

The observable event is download initiation. Change that existing status to:

- **Download started for a complete backup of N records.**
- **已開始下載含 N 筆紀錄的完整備份。**

Apply the same meaning to the existing localized message. Keep the button, data counts and layout. Agent 369 accepted this change. The ordinary UI check is to click the existing backup button during the owner's successful CfT workflow, observe the initiation status, and complete the existing save-and-restore journey. This fix makes product feedback accurate; browser process termination remains an open compatibility diagnosis.

## Existing direct-save pattern

`apps/web/src/lib/galaxy-watch-export.ts:40–50, 66–69` already uses `showSaveFilePicker()`, then `createWritable()` and `pipeTo()`. `PagedAnalysisSources.tsx:46` demonstrates starting the picker directly from the button gesture.

If a later product change chooses that save experience, its narrow implementation is: request the handle in the existing backup button gesture, generate the same native Blob, write it to that handle, and report completion only after the writable closes. Preserve the current path where the picker API is unavailable. The platform requires the picker call to retain user activation; starting it after asynchronous backup generation is the wrong placement. [Chrome File System Access documentation](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access)

The distinguishing ordinary comparison would preserve the account, current backup contents and native extension while changing only final delivery. Successful direct writing and ordinary restoration would establish a working save route. It would not identify a GTK callback. This review proposes no additional crash run, picker implementation, browser flags or compatibility wrapper.

## Upstream GTK evidence

[Chromium issue 551707091](https://issues.chromium.org/issues/551707091) was marked duplicate of [551107198](https://issues.chromium.org/issues/551107198). [CL 8488311](https://chromium-review.googlesource.com/c/chromium/src/+/8488311) merged to main at position 1708674 on **2026-10-01 06:22:27 UTC**. Its actual diff removes GTK module pinning, environment clearing and the GtkSettings property interceptor. It changes GTK initialization; it does not directly modify GIO callback code.

A separate M152 revert, [CL 8305154](https://chromium-review.googlesource.com/c/chromium/src/+/8305154), merged to `refs/branch-heads/7977` at position 2617 on **2026-09-08 20:57:50 UTC**. The official [152.0.7977.120 tag](https://chromium.googlesource.com/chromium/src/+/refs/tags/152.0.7977.120) identifies that change. The observed browser is **152.0.7977.82**; this review did not inspect its exact GTK source or a local native stack.

The host read found GLib/GIO **2.80.0-6ubuntu3.9**, GTK3 **3.24.41-4ubuntu1.2**, and the appmenu GTK3 package installed. Current user GTK settings list **colorreload-gtk-module:window-decorations-gtk-module**, with no appmenu entry. The task environment has no GTK module variables set. These observations establish a relevant upstream compatibility difference. Attribution of the local download exits requires a matching native stack; the recorded stderr supplies no GTK/GIO frames.

## Handoff

- Product owner: `/root/atlas_refinement_369`.
- Confirmed product change: download-initiation wording.
- Native container, cache and object-URL path: retain.
- Additional browser/crash work: none from this review.
- Structured evidence: `evidence/v08/atlas-download-analysis-372/observations.json`.
