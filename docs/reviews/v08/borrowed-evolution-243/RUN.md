# Run and reproduce the 243 candidate

The final application is candidate-v2. The original baseline and first candidate remain available with their actual source and results.

## Static demo

From the repository root:

```sh
python3 -m http.server 24728 --bind 127.0.0.1 --directory evidence/v08/borrowed-evolution-243/source
```

Open:

- Candidate: http://127.0.0.1:24728/candidate-v2/
- Original 240 V4: http://127.0.0.1:24728/baseline/
- Preserved first candidate: http://127.0.0.1:24728/candidate-v1/

Stop the server when finished. The app itself requires no build or Node runtime.

A fresh profile loads the original eight tools. To restore the original fixture in an existing profile, choose 資料 → 還原資料 and select source/fixture.json. The app can export the full current workspace, including unfinished inputs, through 資料 → 匯出此裝置資料與草稿.

## Exact publishing root and relative assets

Publish `evidence/v08/borrowed-evolution-243/source/` as a complete directory at any static HTTPS prefix.

| Entry | Required files in its directory | Shared relative dependencies |
|---|---|---|
| candidate-v2/index.html | index.html, style.css, app.js, sw.js | ../brand/design-system.css, ../fixture.json |
| baseline/index.html | index.html, style.css, app.js, sw.js | ../brand/design-system.css, ../fixture.json |
| candidate-v1/index.html | index.html, style.css, app.js, sw.js | ../brand/design-system.css, ../fixture.json |

The service workers also cache the two shared dependencies. Keep the relative directory structure. The complete brand/ directory includes the generated source assets and attribution. INPUTS.json, CORRECTION-INPUTS.json and design.intent.json remain available for inspection and replay.

There are no remote photographs, fonts, APIs or backend services. HTTPS and localhost enable the existing offline service worker.

Baseline uses browser storage key `borrow-room-cold-240`. Both candidate iterations use `borrow-room-evolution-243`; the final candidate and baseline therefore have separate workspaces on the same origin. Use fresh profiles when comparing initial states across candidate iterations.

## Replay from the archived source and runners

Use the repository checkout containing the productive-ui scripts and package lock. Recorded runtime: Node 24.15.0, Playwright 1.65.2, @axe-core/playwright 4.14.1 and Chrome build 1255. The dependency versions were read directly from the installed packages and package.json.

```sh
npm ci
npx playwright install chromium
node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs candidate-v2 compare-v2.mjs
node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs baseline compare-v2.mjs
node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs candidate-v2 operations-v1.mjs
node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs baseline operations-v1.mjs
```

Run one command at a time. The wrapper selects Playwright's installed Chromium. To use an existing Chrome executable, set PUI_CHROME; PUI_PORT optionally selects another localhost port.

The recorded environment uses:

```sh
PUI_CHROME=/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs candidate-v2 compare-v2.mjs
```

Each replay copies the archived source into an isolated timestamped work directory and writes a new result directory under evidence/v08/borrowed-evolution-243/replays/. REPLAY.json records its exact source, runner, output, browser and port. Product source is unchanged. Each browser runner closes its own Chrome/server in finally and removes its own temporary profile.

## Source / runner / result mapping

| Source | Actual runner | Original output |
|---|---|---|
| baseline/ | compare-v1.mjs | baseline-run1/ |
| candidate-v1/ | compare-v1.mjs | candidate-v1-run1/ |
| baseline/ | compare-v2.mjs | baseline-run2/ |
| candidate-v2/ | compare-v2.mjs | candidate-v2-run1/ |
| baseline/ | operations-v1.mjs | baseline-operations-run1/ |
| candidate-v2/ | operations-v1.mjs | candidate-v2-operations-run1/ |

These source directories are under evidence/v08/borrowed-evolution-243/source/. The runners are under its runners/ directory; outputs and full .log files are alongside source/ and runners/.

The first candidate run stopped at an unmatched-scroll geometry assertion. Its original result, screenshots and source remain frozen. FIRST-EXECUTION.md explains the measurement correction and the separate duplicate-feedback correction in candidate V2. Replaying that original harness uses:

```sh
node evidence/v08/borrowed-evolution-243/runners/reproduce.mjs candidate-v1 compare-v1.mjs
```

Full typed input and every downloaded native output are retained. The main runner includes seven simultaneous drafts, complete record and queue comparisons, actual Undo/reapply, all four phone editor returns, root/fixed-root 200% controls, offline correction, UI clear to an empty workspace, exact native restore, subsequent edit and a separately labeled native loan-ID input.

The main and supplementary observed results, including the tool-note input-pairing error, are documented in V2-OBSERVATIONS.md and OPERATIONS.md under docs/reviews/v08/borrowed-evolution-243/. The public demo always starts from the original fixture, not a task-run export.
