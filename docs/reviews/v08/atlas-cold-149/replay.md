# Replay — atlas-cold-149

## Isolated setup

Use the existing ll1 task `143533fa9e454c3aab30b5c7d92de0f7` or an explicitly allocated review task. The full original command stream is `evidence/v08/atlas-cold-149/driver-inputs.jsonl`; the final output is `driver-output.log`. The review used one TTY Python JSONL driver, timeout 7200 seconds, with each input below 3950 bytes. All runtimes and Chrome processes were owned Popen children. No source edits or real-user data are needed.

1. Check disk use remains below 80%, and ports 24288 / 24289 are free. Leave shared 19544 running.
2. Read only the passed/build setup values from `evidence/v08/release-checks/integration-142/actual-checks.json`. Require passed=true. Serve the exact complete build `/home/nvidia/ping/productive-ui/.artifacts/release-integration-142/dist-integrated-actual`.
3. Create a fresh own directory under `.artifacts/atlas-cold-149-replay`. Use a thin runtime: copy the unchanged actual `scripts/local-server.ts`, symlink its other script dependencies and apps/packages/workers/data/node_modules from `/home/nvidia/ping/training-atlas`, and copy package.json. The original source remains read-only.
4. Launch `node --experimental-transform-types scripts/local-server.ts` from the thin runtime with a clean environment. Set HOST=127.0.0.1, PORT=24288, LOCAL_DB to a new own database.sqlite, LOCAL_WEB_DIR to the exact build, LOCAL_DEV_AUTH_ENABLED=true, DEV_AUTH_SECRET to an own fictional value, CODEX_ENABLED=false, NODE_ENV=development, APP_ORIGIN=http://127.0.0.1:24288. Set MEDIA_DIR, BACKUP_DIR and EXPORT_DIR to own folders. Do not load the actual .env.
5. Use the existing Playwright Python package at `/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages`. Chrome is `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Start it with an own user-data-dir, headless, no-sandbox, remote-debugging-port=0 and about:blank; connect over CDP. Keep its PID for explicit process cleanup. CDP Browser.close alone only disconnects.

## Ordinary UI workload

Create the fictional account through the login UI. Enter complete values from `inputs.json`: two completed sessions, the custom exercise and original image, the full two-week block and three planned sessions. Session entry uses Start training, add exercise, actual per-set fields and Complete training. Use the visible note dialog for the complete notes. Attach `original-front-squat-log.png` to the first front-squat set through its media control. Explicitly save completed-set corrections before exporting.

For a quick independent reproduction of the populated state, create another blank own runtime on 24289 and account through the UI, then use Data and settings > Complete backup > Restore from complete backup, select `native-a-committed.atlas`, and confirm. This is a convenience for replay after Phase 1, not the original cold-review setup.

## True 200% and editing

For each 1440x960, 390x844, 320x568 and 390x480 viewport, capture the normal record, expanded full name and note. Read `double-text.js` and evaluate it as a measurement-only page function after content mounts. Reapply over three passes separated by a brief UI settling interval; retain every returned original/actual font, finite line height and geometry. The root must stay 16px and zoom1. Repeat after opening a new note, set editor or attachment dialog so new inputs are measured too. Never reduce text or remove long values to get a passing screenshot.

Use real keyboard navigation into the middle of the Monday note. Select the "un" inside "unstable", delete, Undo and Redo; compare the entire value at each step. Click Save, observe completion, reload and reread the full value. The original normal and enlarged keyboard steps are in the driver command stream and `keyboard-normal.json` / `keyboard-200.json`.

To reproduce the observed interruption on fresh restored account D: open Monday's note; append `inputs.restored_continuation.addition` using press_sequentially(delay=1); assert the full textbox equals `inputs.restored_continuation.expected`; click the note dialog Save button; immediately page.reload(wait_until='networkidle'); reopen the note. In the recorded run the expected 2785 characters became 2777, missing "ns late.". Export through the native UI to distinguish the recovered local draft from the committed native record. Then restore the suffix with delay=90, click Save, observe the dialog close / synced state and reload: the recorded complete 2785-character value persisted. Exact before/after data and timeline remain in the evidence files named by the sealed report.

## Native transfer and cold offline cycle

Create backup through the native settings UI, refresh the backup list and download its newest item. Import that file into a genuinely blank runtime/account, reread representative full UI fields and export again. Compare full files with:

```sh
python native_compare.py native-a-committed.atlas native-c-committed-restored.atlas
python native_compare.py native-cold-offline.atlas native-d-offline-restored.atlas
```

The helper compares complete raw headers, every record key and array position and media bytes. Keep the complete differences; explain owner and envelope transformations afterward. Never normalize first.

For cold offline, stop and wait for every own runtime/browser, verify their ports closed, retain the original browser profile, and start a new Chrome process at about:blank. Set its context offline before the first application navigation and record navigator.onLine=false. With the original server still stopped, navigate to the app, read, edit, Save, reload and export through the native UI. Import that file into another blank account, reread and export for comparison, then continue editing there. The actual cold-run process and port evidence is preserved in `offline-preclose.json`, `cold-offline-start.json` and `process-closures.json`.

Finally stop only own Popen process groups, wait for exit0, verify ports closed and 19544 still open, remove own reproducible profiles/runtime/databases, exit the JSONL driver normally and drain all read_process output. Preserve the original input, native files, raw comparisons, screenshots and per-element measurements.
