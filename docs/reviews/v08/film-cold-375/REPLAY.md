# Replay the reviewed product

The complete frozen source and inputs are in `.artifacts/film-cold-375/package/`. The product source is unchanged. The review's final native file contains 19 saved orders, 121 history entries, six drafts, 38 original files, 117 undo entries and one pending redo.

## Open a fresh recipient

From `/home/nvidia/ping/productive-ui`, run:

```sh
python3 .artifacts/film-cold-375/package/server.py \
  --bind 127.0.0.1 --port 27162 \
  --source .artifacts/film-cold-375/package/final-source \
  --data .artifacts/film-cold-375/runtime-replay
```

Use an unused runtime directory and a fresh browser profile. Open [the local workspace](http://127.0.0.1:27162).

1. Open the three-dot workspace menu and choose **匯出完整工作室**. This records the empty recipient before transfer.
2. Open the same menu and choose **還原工作室備份**.
3. Select `evidence/v08/film-cold-375/final-cold-client-complete-native.json`.
4. Wait for the order screen. All original data and all four reviewer jobs are included.
5. Open the four new orders SR-0056 through SR-0059. SR-0057 and SR-0058 have unsubmitted edits. The two original pending intake drafts remain.
6. Open 工作室資料 to inspect native Undo/Redo, or export the complete workspace again.

The tested compatible executable is:

```text
/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
Google Chrome for Testing 159.0.8154.6
```

The main visual, desktop, touch and native-zoom assessment used `/usr/bin/google-chrome`, Google Chrome 152.0.7977.82. The report records its cold offline export failures separately.

## Replay the scan-only finding

Select **SR-0059 顏若竹｜還原後的正片重掃**. Read its selected service 僅掃描 and instructions prohibiting another development pass. Observe the primary progress action **完成收件 → 沖片**. The retained final state is 收件 after native Undo; the undone progress action remains available through native Redo.

## Cold offline sequence

The operation recordings use a complete existing profile after all browser/server processes have closed. A new browser starts at about:blank. Offline is set before the first app navigation, with the server still stopped. The compatible sequence then creates SR-0058, uses native Undo/Redo, reloads and exports.

Read `steps/offline-new-work-undo-redo-reload-export.mjs` together with the cold-start step and the saved request log. The final independent cold recipient check is `steps/resolve-client-versus-server-storage-with-full-cold-export.mjs`.

## Traces and raw records

Five complete Playwright traces are under `evidence/v08/film-cold-375/`:

- `main-online-trace.zip`
- `offline-compatible-complete-trace.zip`
- `restore1-complete-trace.zip`
- `restore2-complete-trace.zip`
- `final-cold-client-trace.zip`

For example:

```sh
./node_modules/.bin/playwright show-trace \
  --port 27179 evidence/v08/film-cold-375/restore2-complete-trace.zip
```

`controller.jsonl` and `docs/reviews/v08/film-cold-375/steps/` retain the command sequence, including first collector failures and their corrections. The score and first impressions are independently sealed. `REPORT.md` links the exact native, byte, geometry and storage-path comparisons.
