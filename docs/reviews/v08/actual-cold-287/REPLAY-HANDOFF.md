# Review 287 — final export reproduction handoff

The sealed verdict remains **Atlas 76 / Kanso 83**. This file records execution details and surviving work for subsequent investigation. No further test was run after the verdict.

## Last two native CDP export attempts

Both used Chrome's **persistent default browser context**, returned by `chromium.launchPersistentContext(...)`. No `browser.newContext()` or incognito context was created. Each attempt used the same dedicated profile path after closing the prior Chrome process:

`/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/private/profile-fresh`

The exact context/browser creation is in [controller.mjs](../../../../evidence/v08/actual-cold-287/controller.mjs), function `browser(mode='main', offline=false)`. The final calls used `browser('fresh', false)`, with `acceptDownloads: true`, physical viewport 1440×900, `/usr/bin/google-chrome`, headless mode, and CDP port 25769. The context initially contained an about:blank page; only the app under test was then opened. Both backends were running during these final attempts.

The download-policy command came from a **browser-level CDP session** created by:

```js
const c = await S.context.browser().newBrowserCDPSession();
await c.send('Browser.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: dir,
  eventsEnabled: true
});
```

`browserContextId` was omitted, so the command targeted the default context. It was not sent through a page-level CDP session. `Browser.downloadWillBegin` and `Browser.downloadProgress` listeners were attached on that same browser-level session before the application was opened and before the export control was clicked.

Source: [final-native-cdp-export.mjs](../../../../evidence/v08/actual-cold-287/final-native-cdp-export.mjs). The invoking closeout helper is [finish.mjs](../../../../evidence/v08/actual-cold-287/finish.mjs).

| App | Chrome PID | Native action | Observed download | Exit |
| --- | ---: | --- | --- | --- |
| Atlas | 1461783 | Data and settings → Create backup | Blob; 242,223 total and received bytes; last state `inProgress`; no `completed` event | code null, signal SIGSEGV at 2026-12-08T13:02:02.055Z |
| Kanso | 1462929 | 設定 → 匯出工作空間 | `/api/export/workspace/92835121-c828-4fa0-b90c-b1495f4be4cf/download`; 365,975 total, 0 received; no `completed` event | code null, signal SIGSEGV at 2026-12-08T13:02:17.729Z |

The preceding single-app Playwright Atlas repeat used Chrome PID 1447788 and also exited with code null / SIGSEGV at 12:58:28.743Z, just after the blob download event. [That lifecycle](../../../../evidence/v08/actual-cold-287/final-browser-lifecycle.json) and [the final native lifecycle](../../../../evidence/v08/actual-cold-287/native-final-browser-lifecycle.json) retain complete launch arguments, timestamps, URLs, GUIDs, and native progress events.

### Exit and stderr listener timing

The listener was **not attached at the spawn call**. The exact observed implementation is the `ChildProcess` loop immediately after `await browser('fresh', false)` in `final-native-cdp-export.mjs`. It locates the owned Chrome handle through `process._getActiveHandles()`, using the dedicated `profile-fresh` spawn argument, then attaches `child.once('exit', ...)` and `child.stderr?.on('data', ...)`. These listeners were attached before the app navigation and export action. Chrome startup output preceding that attachment was not captured.

Both final stderr files were initialized to zero bytes and received no bytes after listener attachment. They remain available as [Atlas stderr](../../../../evidence/v08/actual-cold-287/logs/native-final-atlas-chrome-stderr.log) and [Kanso stderr](../../../../evidence/v08/actual-cold-287/logs/native-final-kanso-chrome-stderr.log). Earlier uninstrumented browser exits do not have captured exit codes/signals. Root cause remains undetermined.

## Last completed native archives

These are completed native downloads that were successfully imported through the fresh installations:

| App | Complete archive | Verified restore contents |
| --- | --- | --- |
| Atlas | `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/downloads/atlas-current-complete-after-cold.atlas` | 125 records, 4 attachments, unfinished plan, Upper C record and its offline note continuation; 225,806 bytes |
| Kanso | `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/downloads/kanso-complete-after-cold.zip` | 15 notes, 11 note attachments, one capture draft with its file and offline continuation; 310,413 bytes |

The final new Lower B session and new retrospective were created **after** those archives. No completed final native archive containing that last new work was obtained. The latest full working state remains in the dedicated backend and browser copies below.

## Latest complete working copies

Keep these originals intact for evidence; copy them for a subsequent investigation.

- Atlas backend state: `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/private/fresh/atlas/` — includes `atlas.sqlite`, media, backups, exports, runtime log, and its private local-auth file.
- Kanso backend state: `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/private/fresh/kanso/` — complete dedicated data directory.
- Browser profile: `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/private/profile-fresh/` — includes the local browser state for origins `http://127.0.0.1:25764` and `http://127.0.0.1:25765`.
- Atlas unchanged candidate source/frontend: `/home/nvidia/ping/productive-ui/.artifacts/actual-cold-287/atlas-source/` and `atlas-dist/`.
- Kanso unchanged candidate source/frontend: `/home/nvidia/ping/productive-ui/.artifacts/actual-cold-287/kanso-source/` and `kanso-dist/`.
- Provided launchers: `/home/nvidia/ping/productive-ui/.artifacts/actual-cold-287/review-tools/launch-atlas.py` and `launch-kanso.mjs`.
- Exact launch/state/environment orchestration: `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/controller.mjs`, functions `start`, `browser`, and `open`.

The final complete Atlas working record is session `003c389a-98e7-4a85-b946-c5f12d09df8d`, **Lower B — controlled return after the move**, date 2026-12-09, 61 minutes, ten logged sets, 1,035-character notes, and the original squat image. The new Kanso retrospective is note `e32e82da-d0cc-4037-a207-3174a2a396c3`, **試行後復盤與下一場安排**, with all 23 nonblank body lines, the original 1000×700 diagram, and budget CSV. Both survived the final complete backend/browser restart before the export failure. [Verification](../../../../evidence/v08/actual-cold-287/fresh-final-verification.json) · [Settled Atlas values](../../../../evidence/v08/actual-cold-287/fresh-final-settled-sets.json).

The native CDP download directories are `/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-287/downloads/native-final-atlas/` and `native-final-kanso/`. Their incomplete download material was not promoted to a completed archive.

Full business inputs are [new-workshop-record.txt](../../../../evidence/v08/actual-cold-287/new-workshop-record.txt) and [fresh-workshop-record.txt](../../../../evidence/v08/actual-cold-287/fresh-workshop-record.txt). Full exact interaction code and outcomes are in [operations.jsonl](../../../../evidence/v08/actual-cold-287/operations.jsonl).

## Closeout

All owned app/browser resources were closed. The port probe found 25760, 25761, 25762, 25764, 25765, 25766, and 25769 closed. The terminal worker `6f48dfeaed454d339cd9fca1ae86bcc9` was then ended with EOF followed by shell exit, and the final read returned **completed, exit code 0, has_more false**, cursor 343723. [Worker closeout](CLOSEOUT.md).
