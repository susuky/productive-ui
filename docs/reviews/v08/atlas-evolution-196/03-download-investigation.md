# Native download investigation — candidate CItDdhC8

The restored account completed its original 83-field draft's first Save, reloaded with 92 records, and had zero pending operations and zero conflicts before these downloads. The same profile and database are retained. No Save or restore was repeated during download diagnosis.

## Observed browser outcomes

| Attempt | UI download began (UTC) | Native browser outcome | Retained evidence |
| --- | --- | --- | --- |
| Initial reconnect, mobile headless | 2026-12-07 14:37:59.761 | No completed download event; browser was no longer available when the timeout handler attempted a snapshot. Native process stderr was not captured in this attempt. | `native-final-05-resume-process.log`, `operations.ndjson`, original 241340-byte `.crdownload` |
| Same profile, mobile headless, exit logging | 14:45:20.116 | Chrome PID3742617 exited with SIGSEGV at14:45:20.379, approximately263ms after download began. | `native-final-05-download-continue-process.log`, original interrupted file, explicit page/context/disconnect events |
| Same profile, mobile headful on owned Xvfb | 14:50:42.118 | Chrome PID3753800 exited with SIGTRAP at14:50:42.358, approximately240ms after download began. | `native-final-05-headful-continue-process.log`, original interrupted file, explicit page/context/disconnect events |

The second attempt's preceding stderr contains DBus connection errors. It contains no fatal assertion text or native stack trace. The headful attempt additionally reports GPU initialization and command-buffer failures, followed by Crashpad's `elf_dynamic_array_reader: tag not found`. It also contains no fatal assertion text or native stack trace. These preceding messages are recorded observations; they do not establish the crashing call stack.

The first attempt's native exit signal was not observed. Its result remains a download timeout/browser-loss event. The subsequent two signals are recorded explicitly.

Xvfb PID3753711 and its private display:1 were closed at14:51:27 with exit0. All three attempts closed their own private server through the harness's finalizer. No other Chrome, display, server or profile was targeted.

## Data continuity

`raw/after-013-reconnected-draft-saved.json` contains the complete saved repository. Both continuation attempts compared every record field and the complete outbox with that receipt before clicking Create backup. They retained92 records and an empty outbox.

The original interrupted downloads are preserved at the [historical release revision](https://github.com/susuky/productive-ui/tree/af86070e68417c0d305a4a725a20a40cea198f64/evidence/v08/atlas-evolution-196/exports) with their original `.crdownload` names; the incomplete binaries were removed from the maintained checkout during closeout. They have not been promoted or renamed to completed native exports. The read-only `inspect-interrupted-native.py` helper inspects existing frame lengths, complete records and full original PNG bytes and writes a separate result.

## Fixed source lifetime inspection

The inspected source is the candidate's fixed copy, not a later actual-app dependency:

- `apps/web/src/lib/offline-backup.ts`: the cached bundle is read a chunk at a time into array buffers and copied into new Blobs. Current complete repository rows and draft metadata are serialized by the existing native entry writer.
- `packages/domain/backup-manifest.ts`: the existing native writer constructs a new composite Blob with MIME type `application/octet-stream`.
- `downloadLocalBackup`: the object URL is revoked after60000ms. Both captured native process exits occur within approximately0.27 seconds of Browser.downloadWillBegin.
- `prepareOfflineBackup`: the earlier OPFS repair copies staged bytes before disposing the temporary file. This code is preserved in the candidate.
- `restoreDriveBundle`: it reads the supplied native file and sends its original chunks; it does not dispose or truncate that supplied file.
- The local restore cache refers to the retained original native selection. The original selection file is still present in196 evidence.

The observed crash timing precedes the URL revoke timer. The full interrupted-file inspection and the independent source-account native path determine what bytes reached disk and whether this failure follows the same data/profile path.

## Next concrete checks

The independent source profile retains the original90-row corpus and its queued changes until its first reconnection. `run-source-and-zoom-final.py` performs that native reconnection and export, then runs the independent native200 capture even if the download stage fails. It uses an owned display and closes it in a finalizer. It does not open or edit the restored target account.

This investigation changes no product source and assigns no score. The original189 sealed review remains unchanged.
