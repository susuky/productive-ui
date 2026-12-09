# Reproduce the native work and evidence

## Product review

The products are complete static applications. Use the source directory and complete native input identified in each [Cue](cue/REVIEWER-START.md) and [Shoe](shoe/REVIEWER-START.md) brief. Import and export through **資料**. A normal local HTTP server is sufficient; no product build or package install is involved.

The complete 310 source and earlier inputs are retained in `before-source` and `original-inputs`. The latest full 316 native input is in `inputs/native-work.json`. The complete final native export is in `outputs/native-work.json`.

## Recorded environment

- Productive UI repository: `/home/nvidia/ping/productive-ui`.
- Playwright: 1.65.2 from the existing repository dependencies.
- Initial rendering, native typing and native Ctrl+plus browser zoom: Chrome 152.0.7977.82, `/usr/bin/google-chrome`.
- Final cold/offline work, both empty restores and final composition captures: Chrome 159.0.8154.6, existing executable `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`.
- Final browser language: en-US; time zone: Asia/Taipei; normal DPR: 1.
- Native X11 surface: Xvfb `:346`, 1680×1100; browser viewports 1440×1000, 390×844 and 320×568.
- Product servers: 26780 Cue, 26781 Shoe. Browser CDP ports: 26782 Cue, 26783 Shoe.

Runtime values are in [final-browser-runtime.json](../../../../evidence/v08/cue-shoe-refinement-346/final-browser-runtime.json). The actual earlier Chrome 152 observations remain in `native-textarea-comparison.json`, `native-browser-zoom200-results.json` and the first-cold evidence.

## Native interaction harness

[runs/browser-controller.mjs](runs/browser-controller.mjs) is the complete controller. It launches tracked browser/server processes with owned profiles and logs their process IDs, arguments, native downloads, failed requests and executed run fragments. The actual session used a persistent managed controller and worker; executions were followed through their existing process IDs.

Use a separate copy of the material when replaying the automated runs: they write captures and native exports to the evidence directory. The existing package contains the complete evidence from the recorded session. The default executable in the supplied controller is Chrome 159; `CUE_SHOE_CHROME` can specify another installed executable for a version comparison.

The controller accepts one JSON object per stdin line with `id` and `code`. It executes each command to completion before reading the next. On EOF it closes owned browser and server processes and stops its Xvfb process. The code runs in the controller's `api` context, containing the actual Playwright pages, native-download helpers and owned filesystem paths.

Initialize a replay with `startServer('cue')`, `startServer('shoe')`, then `startChrome(kind,'main',false)` for each product and navigate to its root URL. Load the helpers with:

```js
state.test = (await import('file://' + path.join(doc, 'journeys.mjs'))).helpers(api);
```

Use `state.test.importNative(kind, path.join(doc, kind, 'inputs/native-work.json'))` for each complete input. That helper clicks the product's data control, uses the native file input, confirms the import and waits for the product dialog to close. It does not write product storage directly.

The recorded operations are retained as complete run fragments:

| Run | Purpose |
| --- | --- |
| [journeys.mjs](journeys.mjs) | Native import/export, complete input filling, original-draft readback, original-photo downloads and native touch. |
| [runs/main-work.js](runs/main-work.js) | Real new show/tasks and intake, later-note-preserving Undo/Redo, payments, notice clipboard, collection, cancellation and restoration. |
| [runs/text200.js](runs/text200.js) | Both products, both 200% root modes, both narrow viewports, native typing/paste correction, full-value saves, native-byte comparison and accessibility observations. |
| [runs/text200-r2.js](runs/text200-r2.js) | The actual four-case Shoe rerun after the native text-history fix. |
| [runs/native-zoom.js](runs/native-zoom.js) | Actual X11 Chrome Ctrl+plus/0, editor use and full native comparison; selected-ticket restoration after search. |
| [runs/cold-offline.js](runs/cold-offline.js) | Entire browser/server shutdown, first navigation already offline, actual cached source bytes, full native transfer, real offline work and original-photo downloads. |
| [runs/two-empty-restores.js](runs/two-empty-restores.js) | Two previously absent profiles per product, native zero-record/zero-draft exports, exact restores, meaningful work between restores and original full readback. |
| [runs/recovery-chain.js](runs/recovery-chain.js) | Two stage reversals/reapplications and two payment reversals/reapplications, with explicit original event preservation. |
| [runs/final-compositions.js](runs/final-compositions.js) | Same complete input in both actual compositions, empty/populated/active, all three viewports and native complete-content equality. |

A run fragment is executed with this controller expression:

```js
return await new Function(
  'api',
  'return (async()=>{with(api){' +
    fs.readFileSync(path.join(doc, 'runs/main-work.js'), 'utf8') +
  '}})()'
)(api);
```

For the native zoom run, discover actual X11 window IDs by the tracked Chrome process ID with `xdotool search --onlyvisible --pid`, and assign them to `state.zoomWindows`. The actual session's IDs and measured 100%/200%/reset dimensions are retained in the evidence. The 200% text run imports the unmodified frozen helpers from `skill/scripts` and saves each original computed font/line-height record.

The cold run deliberately checks the about:blank state, stopped server, disabled HTTP cache and offline state before the first application navigation. Its first response must come from the service worker. It then downloads through the native product UI and compares the complete native files. The network-bypass probe makes a real failing request. It never inserts application records through browser evaluation.

## Direct comparison and image sheets

From the repository root, or the unpacked portable materials root:

```sh
python3 -B docs/reviews/v08/cue-shoe-refinement-346/compare-full-values.py
```

The script compares the complete source/reference trees, original file bytes, every original record/draft at the listed checkpoints, complete native transfer pairs, embedded original photos and final authored values. It writes a detailed result and complete textual source patches. The portable materials also include the unmodified reference paths used by this comparison.

[make-contact-sheets.py](make-contact-sheets.py) creates the comparison sheets and thumbnails from the actual captured PNGs. It changes no product screenshots or native files.

## Retained failures

The original native-text failure, the monetary-output-only follow-up failure, both Chrome 152 cold-property observations, the original upgrade mismatch, the first recovery-prefix expectation and the first run fragments remain alongside the successful results. See [EVIDENCE.md](EVIDENCE.md) and the chronological `raw-events.jsonl`. The final readback of the recovery chain follows the already-executed operations; it does not repeat them.

The two entire browser/server shutdown records and final process ledger are in [PROCESS-AND-CLEANUP.md](PROCESS-AND-CLEANUP.md). Browser profiles are private runtime data and are removed after the complete native outputs are retained.
