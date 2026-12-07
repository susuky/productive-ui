# Kanso 212 — native replay recipe

## Inputs, source and runtime

Use the newly merged current frontend for the review build. Preserve concurrent App/DatabaseEditor/DatabaseSchedule/NoteTabs/database-schedule.css/database-toolbar.css changes. Apply only `02-minimal-source.patch`; rebuild with the existing shared dependencies. The builder's tested snapshot and build are `.artifacts/kanso-evolution-212/candidate-source` and `candidate-final-dist`, entry `/assets/index-BsB1vzMc.js`.

Complete native inputs:

- Visual match: `/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-212/001-input-merged-native.zip`, 215,263 bytes. Original sealed209 `009-imported-merged-native.zip` bytes are identical.
- Full cold/unfinished replay: `/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip`, 232,062 bytes. Original sealed209 `030-offline-with-unsaved-draft-native.zip` bytes are identical.

Existing executable paths:

```text
Python /home/nvidia/ping/markword/.venv/bin/python
Node /home/nvidia/.nvm/versions/node/v24.15.0/bin/node
Chrome /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
```

The neutral private server helper is `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-212/server.mjs`:

```js
import readline from 'node:readline';
const { startKanso } = await import('/home/nvidia/ping/kanso/server/index.mjs');
const runtime = await startKanso({
  dataDir: process.env.DATA_DIR, port: Number(process.env.PORT),
  previewPort: Number(process.env.PREVIEW_PORT), host: '127.0.0.1', seed: false
});
const rl = readline.createInterface({input: process.stdin});
for await (const line of rl) {
  if (line.trim() === 'close') { await runtime.close(); break; }
}
rl.close();
```

Launch it with an explicitly new private `DATA_DIR`, `PORT=24552`, `PREVIEW_PORT=24553` and `KANSO_DIST_DIR` pointing at the review build. Separate visual/restore runtime used 24550/24551. Confirm these private ports are free. Shared19544 is outside this replay. No user database or actual environment file is needed. The empty private runtime presents `開始書寫`; no login step was required.

For a build, the existing `build.py` invokes shared TypeScript `tsc --noEmit`, then Vite `build --configLoader runner --outDir <private-dist>` from the captured frontend working directory. Both commands exited0 for the final candidate.

## Native import, keyboard and export

Launch a new persistent Chrome context with the explicit executable above, `headless=True`, `--no-sandbox`, `accept_downloads=True`, and an empty private profile. Set viewport1440×1000. Keep the profile for the later cold reopen.

```python
page.goto('http://127.0.0.1:24552/')
page.get_by_role('button', name='開始書寫', exact=True).wait_for()
page.locator('#workspace-import-files').set_input_files(full_native_zip)
page.locator('textarea.document-title').wait_for()
```

Open river note `248070a7-c870-4b91-ae22-f84eb4868485` from `.brand-home` using `[data-desk-note="<id>"]` when needed. Click `[contenteditable=true]`, Control+End, Enter, then `keyboard.type` a meaningful multi-sentence continuation. Record the complete original/typed/Undo/Redo text. Control+Z must remove the paragraph; Control+Shift+Z restores it. Control+S, reload, and compare full editor text to the Redo text.

Native export, online and offline:

```python
page.get_by_role('button', name='設定', exact=True).click()
with page.expect_download(timeout=45000) as event:
    page.get_by_role('button', name='匯出工作空間', exact=True).click()
event.value.save_as(output_zip)
page.keyboard.press('Escape')
```

## Storage pending and full download

Open 設定 → 離線下載. For deterministic pending-state observation only, hold the promise returned by the browser's real `navigator.storage.estimate`, record DOM mutations, then release it by calling the original estimate. Expected pending text is 載入中…; release must show the real usage and pack state. Restore the original browser method afterwards. The app source is unchanged by this observation.

```python
page.get_by_label('離線下載範圍', exact=True).select_option('workspace')
page.get_by_role('button', name='下載', exact=True).click()
page.wait_for_function(
    "document.querySelector('.offline-pack')?.innerText.includes('已下載')",
    timeout=45000)
```

Record12 notes, complete pack, native unfinished draft and the loaded entry asset. Close settings, return home, close the entire persistent context, write `close\n` to the private server stdin and wait for exit0. Record that no Chrome process for that private profile remains. Original image/download have not been opened yet.

## Whole-cold first navigation and F2

Reopen the same persistent profile. Create a new about:blank page, call `context.set_offline(True)` before any navigation, and record `navigator.onLine == False`, page URLs and the closed server state. Navigate `http://127.0.0.1:24552/?view=home` and wait for the native overview rows.

Install a mutation observer recording: body contains `這篇筆記尚未下載至此裝置`; a button text equals `重試`; number of editable surfaces. Record every response URL/status and pageerror. Open original interview note `6a36744b-a7d2-44b8-8cf2-874217c3d207` using its data-desk-note control. The complete editor must open, with no false warning/Retry and no request to `/api/notes/<id>/record-properties` for this ordinary note. Keep traces through editor readiness; the baseline503/false-warning reproduction is in009 and the final correct trace is054.

## Unprimed original media and next Save

Return using button 筆記總覽, open original course plan `1833b959-9edf-4354-8726-0075c5179b47`, scroll `img[alt="workshop-layout.png"]` into view, wait for naturalWidth>0 and open it. Record decoded1000×700, offline status and original URL. Download link `下載附件 material-budget.csv` via `expect_download`; compare its309 bytes to the original attachment bytes in the native ZIP. Keep the downloaded file.

Return to the original interview. At1440 width, click the native editor, Control+End, Enter, type a meaningful offline continuation, then Control+S. Record its complete before/after text. Use the native export control while still offline to save an independent backup. The builder's corresponding backup is `057-final-offline-next-save-native.zip`.

## Reconnect, independent empty restore and another Save

Restart the private server using the same private data directory and build. Set the existing cold context online. Wait for the native 已同步 state, reload the note and compare its full text to the offline-saved text. Export the native workspace again. Builder evidence is058/059.

For restoration, use a brand-new empty data directory and brand-new browser profile, with the same build on24550/24551. Record 開始書寫, zero rows and the loaded entry. Native-import the offline backup from the preceding step. Open the same interview note and compare the entire restored text to the offline text. Export immediately before further edits. Recursively compare every `workspace.json` field/array and all native members against the offline backup. Expected restore-only changes are export time, source origin and10 physical attachment paths; all other fields and order match. All document/version binaries,10 original attachment bytes and the86-byte pending attachment match. The six derived Markdown files change only physical attachment links.

Open `.mobile-dock-capture` at390×844. The native `快速記錄內容` field must contain the full original unfinished text; the original filename and destination remain visible. Close without saving. Then open the interview, append another meaningful paragraph with normal keyboard input, Save and reload. Verify the complete new text and export once more. Builder evidence is060–063.

## Complete comparison and globals

The driver defines `nativeDiff(a,b,path='$')` as a recursive comparison of all objects, arrays, lengths and scalar values; `archiveBytesReport(left,right)` compares every member with attachment storage locations mapped by unchanged attachment IDs. Its full source is retained in `evidence/v08/kanso-evolution-212/driver-inputs.jsonl`. This file also retains every literal UI action and failed/qualified attempt. Original ZIPs remain untouched.

Useful final-run globals in that retained script are `np`/`finalNativeBrowser`/`finalNativeServer` for online preparation; `fcp`/`finalColdBrowser`/`finalNativeServer2` for cold and reconnect; `frp`/`finalRestoreBrowser`/`finalRestoreServer2` for independent restore. `finalRedo`, `finalOfflineText`, `finalRestoredText` and `finalRestoreContinued` contain complete compared editor text. `envFinal` and `envFinalRestore` always point to their explicit isolated data directories. The managed driver is closed after delivery; use a new private runtime for a new review, not those stale globals.

Finish by closing all private browser contexts and server helpers, stop Playwright, confirm the private ports are closed, and drain the managed process to exit. The final resource record is `evidence/v08/kanso-evolution-212/final-resource-closure.json`.
