# Reproducing the 240 experiment

The 240 product score (89/100), world-class decision (NO), sole-install decision (NO), protocol and adoption judgments remain frozen. This supplement packages the actual source and harnesses; it does not replace any original result.

## Source layout

- `source/v1/` through `source/v4/`: complete HTML, CSS, JavaScript and service worker for each reviewed version.
- `source/brand/`: generated design system and all material assets, including attribution.
- `source/fixture.json`: the same eight fictional tools used in every version.
- `source/INPUTS.json`: complete long names, typed notes and unfinished inputs.
- `source/design.intent.json`, `source/exploration.html`: original intent and the two evaluated compositions.
- `source/watch-probe/`: isolated source used by the observed watcher experiment.
- `runners/`: every actual browser and package runner, plus the archive helper and the replay adapter.
- `SOURCE-INVENTORY.json`: original-to-archive mapping for all 45 files, with byte lengths. Every copied file was compared directly with its source bytes.

These paths are relative to `evidence/v08/sole-skill-cold-240/`. Keep each version next to the common `brand/` and `fixture.json`.

## Open the app

From the repository root:

```sh
python3 -m http.server 24724 --bind 127.0.0.1 --directory evidence/v08/sole-skill-cold-240/source
```

Open `http://127.0.0.1:24724/v4/`. A fresh browser profile loads the original eight tools. All work stays in that browser profile. The native commands are 資料 → 匯出此裝置資料與草稿, 還原資料 and 清空資料. Stop the server when finished.

The app requires no framework build or external photographs. Its service worker is available on localhost. All four historical versions intentionally retain the original storage key; use separate browser profiles when manually comparing them.

## Replay ordinary UI tasks and targeted checks

Use a repository checkout with its Node dependencies installed, including Playwright and @axe-core/playwright. The runners import the repository's productive-ui audit scripts. Node 24.15.0 and Chrome 1255 were used for the recorded execution. Set `PUI_CHROME` to an installed Chrome executable, or allow Playwright's installed Chromium to be selected. `PUI_PORT` optionally changes the scenario's dedicated localhost port.

```sh
PUI_CHROME=/path/to/chrome node evidence/v08/sole-skill-cold-240/runners/reproduce.mjs v4
PUI_CHROME=/path/to/chrome node evidence/v08/sole-skill-cold-240/runners/reproduce.mjs v2
PUI_CHROME=/path/to/chrome node evidence/v08/sole-skill-cold-240/runners/reproduce.mjs v2-supplement
```

Run one scenario at a time. Each replay uses a new timestamped source directory under `.artifacts/sole-skill-cold-240/replays/` and writes results under `evidence/v08/sole-skill-cold-240/replays/`. The adapter changes only the repository path, isolated source/output paths, browser executable, package import URLs and local port. It records those substitutions in REPLAY.json and preserves the original runner. The browser runners close their own browser and HTTP server in finally blocks.

The reference website screenshot in the directions scenario also requires network access to the original public reference. Product task scenarios use the local app.

## Exact source, runner and original-result mapping

| Scenario | Source | Actual archived runner | Original evidence |
|---|---|---|---|
| directions | exploration.html, brand/ | preview-directions.mjs | root direction/material/reference PNGs and reference-visible.txt |
| v1 | v1/ | run-product.mjs | v1-run1/ and v1-run1.log |
| v1-supplement | v1/ | supplement.mjs | v1-supplement/ and v1-supplement.log |
| v2 | v2/ | run-product-v2.mjs | v2-run1/ and v2-run1.log |
| v2-supplement | v2/ | supplement.mjs | v2-supplement/ and v2-supplement.log |
| v3-original-gates | v3/ | package-gates.mjs | v3-package-gates/ |
| v3-original-targeted | v3/ | final-gates.mjs | v3-targeted/ |
| v3-corrected-gates | v3/, watch-probe/ | package-gates-corrected.mjs | v3-package-gates-corrected/ |
| v4 | v4/ | final-gates-v4.mjs | v4-targeted/ |
| v4-settled | v4/ | settled-images.mjs | v4-settled/ |

The scenario names in the first column are accepted by reproduce.mjs.

## Preserved failures and observations

The original v1 runner reported 14 passing scenarios. Subsequent native-image and interaction inspection found the 200% editor-control problem and the continuous-typing Undo problem; their original reports remain present. V1-SUPPLEMENT.md and V1-OBSERVATIONS.md explain the stricter follow-up and resulting corrections.

The original v3 package gates failed because the readiness locator matched all eight rows. Both those logs and the corrected unique-locator run are retained. The original v3 targeted check found a real post-export touch-target failure. V4 corrected that control and passed the targeted check. Replaying a historical failing scenario preserves that behavior; its process exit is not a new regression introduced by the archive.

The full ordinary-task sequence is in v2-run1 (15 scenarios); focus and native Undo/Redo are in v2-supplement. V4 adds targeted semantic, touch, first-data, keyboard, phone and two 200% checks. These are separate recorded scopes.

## Verified archive replay

On 2026-12-08, archive-240.mjs copied 45 files and reported `allBytesEqual: true`.

The public replay command then ran from the archived runner with `PUI_CHROME=/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`:

- scenario: v4
- exit: 0
- results: 1 passed, 0 failed, pageErrors: []
- output: `replays/2026-12-08T02-43-00-919Z-v4/v4-replay/`
- full process logs: `source-archive.log` and `public-reproduce-v4.log`

The replay results were read after execution. Desktop, phone and post-export audits each reported zero productive-ui findings, zero axe violations and zero overflow; native fixture values matched. Both phone text-enlargement modes reported 100% reachability for their required controls.
