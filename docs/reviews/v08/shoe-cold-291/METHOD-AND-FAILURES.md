# Method and first-failure record

Task: shoe-cold-291  
Durable task: `181e2bcd3a214ea88edec3d03ee9e9ab`  
Product verdict sealed in `VERDICT-SEALED.md` before this procedural closeout document.

## Browser and server

- Node: `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`
- Chrome: `/usr/bin/google-chrome`
- Playwright: existing repository dependency, connected over CDP.
- Frozen server: `docs/reviews/v08/shoe-refinement-288/frozen-source/server.cjs`.
- Server port 25842; Chrome debug port 25843.
- Owned executable harness: `.artifacts/shoe-cold-291/driver.mjs`.
- Profiles: `profile-main`, `profile-fresh`, `profile-transfer-empty`, all under that owned artifact root.
- The remote command tool's working directory was `.`, which resolves to `/home/nvidia/ping/productive-ui`.
- No dependency installation or build was performed.

Chrome was spawned with its own user-data-dir, headless mode, no-first-run, no-default-browser-check, no-sandbox, disable-gpu and disable-dev-shm-usage flags. Each spawn attached stdout/stderr capture and an exit listener immediately. Browser work used the default context returned by `browser.contexts()[0]`.

The original driver process ID was `c82d70d1daa84e0cb9b929715aed5622`. Follow-up commands were sent to that same process. Exact command tool calls remain in the durable task. A command failure was observed before resuming from the resulting UI state.

## Native download method

A browser-level CDP session configured `Browser.setDownloadBehavior({behavior:'allow', downloadPath, eventsEnabled:true})`. The receipt stream retains the complete `Browser.downloadWillBegin` and `Browser.downloadProgress` events. A download was read only after a `state:'completed'` event provided its actual file path.

Downloads used browser-native anchors/buttons. No Playwright saveAs path, intercepted substitute blob, abbreviated file, synthetic export or new file-integrity mechanism was used.

The initial download directory was reused for two workspace downloads with the same suggested filename. Chrome's native allow behavior placed the second file at the same path. The initial baseline completion/readback is preserved in `08-native-export-baseline-result.json`; its complete records and drafts had already compared equal to the supplied original. The second file was moved intact to `downloads-pre-cold`. The baseline was subsequently imported and downloaded again through native UI in a new profile to `native-download-04`, producing an actual preserved 5,635,562-byte file with complete equal records and drafts. Every following download used a distinct directory.

The raw original PNG download events include their complete data URLs. The full durable output was drained after the first large event. Subsequent console event summaries omit that payload while the complete raw event file retains it.

## Text-only 200% and native browser zoom

For text-only 200%, the harness gathered every HTMLElement's computed font-size and line-height before applying any change. Each font-size became exactly twice its initial pixel value; numeric line-heights were doubled. The font declarations were the intervention. Viewport size, device pixel ratio and visual viewport scale remained 320×568, 1 and 1 respectively.

Measured samples include body/control text 16→32px, detail title 19.2→38.4px, and photo title 20.8→41.6px. The detail, editable form and original-photo viewer were exercised. The enlarged save control was hit-tested and used to save the imported pending note. The enlarged original-photo download control was scrolled into view and produced the full original PNG. Reload restored normal styles between scenarios.

Native browser zoom was separately changed through the actual `chrome://settings/appearance` `select#zoomLevel` control. Setting 2 produced a 720×500 CSS viewport with DPR 2 in the first 1440×1000 run. A later run started from a 390×844 page and observed 195×422 with DPR 2. Actual settings and metrics are retained in `18-native-zoom-observed.json`, `18-zoom-state-recovery-result.json`, `32-native-zoom-framing-result.json` and `32-native-window-capture.json`.

The first full-page Playwright capture at native zoom timed out. CDP captures were then preserved with their observed framing; some capture surfaces cropped or recomposed the frame. These screenshot-framing anomalies received no product deduction. The native zoom evidence includes the actual setting and viewport/DPR/layout values. Text-only visual findings use the independently captured 320×568 images with DPR 1.

## First harness failures preserved

The four command failures below are retained verbatim in `evidence/v08/shoe-cold-291/FIRST-FAILURES.json` and the full session event log.

| Command | First observed failure | Continuation from observed state |
|---|---|---|
| 17-browser-zoom-200 | Playwright page.screenshot timed out after 30 seconds. | Read the still-current native zoom setting and dimensions. Used CDP captures, preserving their framing and the original failure. |
| 19-new-intake-draft | getByLabel 原始照片 resolved both a file input and a hidden photo dialog. | Read the already-filled form. Uploaded once through the observed open-dialog file input and preserved the complete draft. |
| 24-reschedule-offline | Expected save accessible name 儲存維修單 did not match the quick-reschedule button. | Read the open dialog and its populated date/time. The observed button name was 儲存時間; that button saved the existing edit. |
| 30-after-import-new-work | Expected mobile ← 清單 control was absent after the preceding filter action had already returned to the list. | Preserved the first resulting screenshot and the already-created #004. Captured that list and exported the existing state. |

Preparatory tool responses are also retained in the durable task: an absolute cwd was rejected before the first input-copy command (job `ee1017f498e343479d467cb3f1c25a04`); the command then succeeded with cwd `.`. A requested read_process page size exceeded the tool's 131072-byte maximum; the same process output was drained in allowed pages. Early image reads before a screenshot existed returned file-not-found; they made no product change. A queued read observation was resumed through its original job after the client attempted to store a missing cursor.

No failed product action or product-source repair was hidden by these continuations. The preserved failures identify the exact harness operation and UI state, allowing a reviewer to distinguish the action itself from selector and capture behavior.

## Offline sequence

1. Warm original profile and complete native input were exercised.
2. Whole Chrome PID 1490042 received Browser.close and exited 0.
3. Owned server PID 1490028 received SIGTERM and exited.
4. Chrome PID 1531195 launched the same profile to about:blank.
5. Offline was enabled before the first application navigation. The native online property was recorded, never replaced.
6. App data and UI restored with the owned server still stopped.
7. A unique same-page no-store fetch was issued while Network.setBypassServiceWorker was true. It rejected with TypeError and net::ERR_INTERNET_DISCONNECTED.
8. Original photograph, original draft, new intake draft, new #003 save, original-photo native download and workspace native export were exercised while the server remained stopped.
9. A pickup reschedule was saved offline; the server then restarted and the page reloaded with the same content and history.
10. The actual native-download-03 file was imported into a separate, observed empty profile, followed by new #004.

The actual online property was false in the blank page before navigation and true in the restored application. Both are preserved in `22-cold-offline-result.json`, together with the stopped-server state and network rejection.

## Closure

Chrome exits: 1490042, 1531195, 1548451 and 1553568, all code 0. Server exits: 1490028 and 1545634, both SIGTERM. The driver received EOF, printed driver-input-closed, exited 0 and had no unread output. Both 25842 and 25843 returned connection refused at closure.

Complete input files, native downloads, screenshots, body snapshots, per-step JSON receipts, full raw download events and process signal/exit events remain in the owned evidence directory. The scope was not cleaned by deleting evidence or profiles.

A replay should use a new owned evidence directory and profiles to retain this sealed run. The durable task preserves the original sequence and exact follow-up commands.
