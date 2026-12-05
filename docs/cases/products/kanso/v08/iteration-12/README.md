# Kanso iteration 12 — semantic reading return and deliberate canvas reading

Iteration 12 is deployed at [Kanso](https://kanso.learning-shelf.workers.dev). The final review build is frozen at `/tmp/kanso-v08/dist-iteration12`. The source changes are limited to four existing frontend files and one meaningful browser regression: **203 added lines, 27 removed lines** relative to the exact dirty working tree saved before this iteration.

The work follows the frozen findings in `docs/reviews/v08/daily-products-cold-9/`. All screenshots in this case use fresh fictional data. Production smoke records readiness, origins, redirects, and asset responses; it does not publish user note contents.

## What changed

### Return to the edited argument

The reproduced route was:

1. Open **潮汐觀測：把訊號放回脈絡** (`?note=v12-attention`).
2. Keep the chapter panel open and choose **觀測 35：校正季節偏差**.
3. Click the heading, press End and Enter, and type a new paragraph.
4. Open the breadcrumb **閱讀清單**, then use the app's **上一頁**.

The iteration 11 frontend saved the edit but returned to chapter 26. The visible workspace was 883 px wide before navigation. At its old unmount-time capture, that same workspace was still connected but had already narrowed to 604 px. The old binary search therefore saved `long-heading-26` while the scroll position was still 8661. The returned scroll position became 6501. The observed layout and storage calls are retained in [anchor-probe-results.json](anchor-probe-results.json).

The app now captures the current reading anchor **before** the outgoing route changes its layout. The anchor stores a real block ID and, when the editor has a visible caret, the text offset within that block. Restoration follows that text point through line wrapping. On a shorter viewport the point is kept inside the available reading height. An explicit chapter command releases the prior restoration hold so that a later navigation to chapter 18 takes effect.

The same mechanism covers the existing note, desk, graph, course, task, and note-list routes. It does not force editor focus or rewrite note content.

| Observed route | Iteration 11 | Iteration 12 |
| --- | --- | --- |
| Edited chapter 35 → breadcrumb → app Back | Scroll 8661 → 6501; chapter 26 | Scroll 8661 → 8661; edited paragraph remains visible |
| Reload after return | Wrong chapter retained | Edited paragraph retained |
| Browser Forward / Back | Edited paragraph outside viewport | Edited paragraph visible |
| Return and reload at 390×640, 320×568, 390×360 | Edited paragraph outside viewport | Edited paragraph visible at all three sizes |
| Select chapter 18 after restoring | Candidate exposed a competing restoration hold | Explicit chapter selection and a subsequent source return both work |

The recorded narrow-screen returns deliberately use different scroll pixel values because the same text wraps differently. The regression checks the actual paragraph's geometry and pointer visibility.

### Read a source on the actual canvas

**顯示全部內容** uses the existing scene-framing calculation with the actual stage bounds. It remains an overview of every native card, arrow, and label. The new **閱讀所選卡片** action in the existing toolbar focuses the actual selected source card at a useful reading scale.

Reading changes the camera only. Card IDs, source relationships, positions, sizes, rotations, arrows, and labels remain intact. The camera becomes a deliberate user view and survives source editing, return, and reload. In a short viewport the card begins 16 px below the stage top; the remainder is available by panning.

| Viewport | Before Fit zoom | Final Fit zoom | Read selected zoom | Read selected title / excerpt |
| --- | ---: | ---: | ---: | ---: |
| 390×640 | 0.30 | 0.443 | 1.00 | 23 / 16 px |
| 320×568 | 0.30 | 0.356 | 0.90 | 20.7 / 14.4 px |
| 390×360 | 0.30 | 0.342 | 1.00 | 23 / 16 px |

The old Fit produced a 6.9 px title and 4.8 px excerpt. Whole-scene Fit on a phone still serves spatial orientation; the selected-card command provides readable source text. Manual zoom and pan remain available and persist. A third long-title source was inserted, read, edited, saved, reloaded, and returned to through the real UI. Its native card refreshed without moving or resizing the existing cards.

### Keep tools in place

The source-opening action now sits at the end of the existing toolbar. Insert, Fit, and drawing keep their positions as selection changes. Their desktop horizontal displacement fell from **872 px to 0 px**. The same transition was checked at 390×640, 320×568, and 390×360.

At 320 px, the existing row contains seven 44 px targets with compact icon treatments and accessible names. At 390 px, Insert retains its visible text. This adds no permanent secondary row.

## Evidence and comparisons

[measurements.json](measurements.json) contains the recorded reading positions, toolbar rectangles, zooms, painted text sizes, preserved geometry, and verification outcomes. [caseviewer-pairs.json](caseviewer-pairs.json) supplies the seven absolute-path pairs for the case viewer.

| Pair | Dimensions | Before | After |
| --- | --- | --- | --- |
| Edited chapter after breadcrumb / app Back | 1440×900 | [Before](evidence/before-history-deep-edit-app-back-1440x900.png) | [After](evidence/release-history-deep-edit-app-back-1440x900.png) |
| Semantic reading return | 320×568 | [Before](evidence/before-history-cross-width-return-320x568.png) | [After](evidence/release-history-cross-width-return-320x568.png) |
| Semantic return in a short viewport | 390×360 | [Before](evidence/before-history-cross-width-return-390x360.png) | [After](evidence/release-history-cross-width-return-390x360.png) |
| Selected-source toolbar | 1440×900 | [Before](evidence/before-canvas-toolbar-selected-1440x900.png) | [After](evidence/release-canvas-toolbar-selected-1440x900.png) |
| Two-source Fit overview | 390×640 | [Before](evidence/before-canvas-fit-390x640.png) | [After](evidence/release-canvas-fit-390x640.png) |
| Selected-card reading | 320×568 | [Before](evidence/before-canvas-selected-320x568.png) | [After](evidence/release-canvas-reading-320x568.png) |
| Selected-card reading, short viewport | 390×360 | [Before](evidence/before-canvas-selected-390x360.png) | [After](evidence/release-canvas-reading-390x360.png) |

Every pair uses the same fictional source content in a separate fresh fixture. Native card geometry matches across the compared runs; generated element IDs differ between runs, and preservation is checked within each run. The final two pairs compare the same selected card with the new explicit reading action applied in the after state. The camera difference is intentional and recorded in the manifest.

The final short-height semantic-return and 320 px selected-card images were inspected directly after final verification. The earlier candidate images and their inspection history are retained.

## Verification

| Verification | Final result | Recorded output |
| --- | --- | --- |
| TypeScript and production build | Passed | [final-build-complete.log](final-build-complete.log) |
| Deep-edit return, stable controls, two/three-source reading, real save/reload | 21/21 | [release-results.json](release-results.json) |
| App history, browser history, three viewport returns and reloads | 10/10 | [release-history-results.json](release-history-results.json) |
| Iteration 11 strong paths, including structured evidence and keyboard drawing controls | 23/23 | [release-preservation-results.json](release-preservation-results.json) |
| New app regression: actual visible paragraph / heading checks | 11/11 | [regression-complete/results.json](regression-complete/results.json) |
| Existing single-card height/reload, geometry, manual-camera regression | All three conditions true | [canvas-viewport/results.json](canvas-viewport/results.json) |
| Incremental patch reverse check | Passed | [source-patch-check.log](source-patch-check.log) |
| PUI package / source check | No iteration-12 errors; 13 external review-HTML asset links remain | [package-check.log](package-check.log) |

The PUI checker reported 13 broken asset links in the preserved raw HTML under `docs/reviews/v08/polish-cold-10/provenance/` (`mend-index.html` and `squoosh-index.html`). No iteration-12 link errors remain. The first packaging check is retained in [package-check-first.log](package-check-first.log); its own log-file link resolved once that file had been written. [package-check-result.json](package-check-result.json) records the final scope.

All final browser runs reported zero runtime errors. The preservation replay includes the actual Space and ArrowRight native radio behavior, selected drawing-panel bounds, typed database evidence, source editing, arrows, intentional zoom/pan, and camera retention.

The principal final replay recorded 38,748.97 ms; the history replay 17,262.40 ms; the standalone browser regression 6,018.43 ms. These are the harness's observed elapsed values, including its programmed waits. The replay workloads differ.

### Retained failures

The baseline principal replay passed 2/5 checks and the baseline history replay passed 1/10; both recorded zero runtime errors. The failures establish the observed reading-position and toolbar defects.

All intermediate probes and candidates remain in this folder. They include:

- The initial pre-navigation capture candidate and the diagnostic transient-width probe.
- The first mobile history locator failure, followed by the corrected replay.
- A cross-width candidate that failed short-height restoration.
- The first standalone regression's ambiguous breadcrumb locator; the corrected baseline still failed the actual reading check.
- An unclamped desktop caret position that remained outside the phone viewport after a five-second settling allowance.
- A candidate where restored reading state competed with the later chapter-18 command.

The relevant logs, result JSON, screenshots, candidate source files, and intermediate build directories were preserved. The accepted source is in [source-after](source-after), and the exact incremental patch is [source.patch](source.patch). The source scope is [source-scope.json](source-scope.json).

## Source and input provenance

The exact dirty baseline source is under [source-before](source-before). The iteration 11 frontend was copied to `/tmp/kanso-v08/dist-iteration12-before` before edits. The frozen final frontend is `/tmp/kanso-v08/dist-iteration12`.

Changed files:

- `src/App.tsx`
- `src/components/NoteSurface.tsx`
- `src/components/CanvasEditor.tsx`
- `src/components/canvas-focus.css`
- New `tests/deep-reading-return.browser.mjs`

The app working tree was not staged, committed, or reset. Existing dirty work and previous iterations remain in place.

The complete shipping Productive UI skill was copied before implementation at **2026-12-04 22:56:33 UTC**. The actual reads and their timing are recorded in [input-provenance.txt](input-provenance.txt). They include SKILL.md, art direction, typography, refinement, frontend engineering, interaction, layout, measurement, and accessibility. [skill-input-files.txt](skill-input-files.txt) lists the complete input snapshot; other copied chapters preserve navigation and are not claimed as reads. The measurement and interface-audit helpers used by the replay come from this snapshot.

## Reproduce with fresh fictional data

Use [fixture.mjs](fixture.mjs) with a new private data directory and an explicit final build:

```bash
KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration12 \
KANSO_V08_DATA=$(mktemp -d /tmp/kanso-v08/cold-kanso12-XXXXXX) \
KANSO_V08_PORT=4396 \
KANSO_V08_PREVIEW=4397 \
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-12/fixture.mjs
```

Open `http://127.0.0.1:4396`. Port **4397 is the HTML preview sandbox**, not the frontend. The fixture contains 14 fictional notes, 11 relations, and the 45-section research note. Its initial canvas is empty so a reviewer can create their own scene. Its default dist remains the baseline; the explicit environment variable above selects the final build.

The recorded route and canvas sequence are executable in [replay.mjs](replay.mjs). The complete history sequence is [anchor-history-replay.mjs](anchor-history-replay.mjs); the previous iteration's concrete strong paths are in [preservation-replay.mjs](preservation-replay.mjs). Each launches a fixture child using fresh private data and closes the browser and server after completion. Use new phase names when rerunning so the recorded evidence stays intact:

```bash
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-12/replay.mjs reproduction /tmp/kanso-v08/dist-iteration12
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-12/anchor-history-replay.mjs reproduction-history /tmp/kanso-v08/dist-iteration12
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-12/preservation-replay.mjs reproduction-preservation /tmp/kanso-v08/dist-iteration12
```

The new regression runs from the Kanso repository:

```bash
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration12 \
KANSO_EVIDENCE_DIR=/tmp/kanso-v08/reading-return-reproduction \
node tests/deep-reading-return.browser.mjs
```

A new build can use `npm run build -- --outDir /tmp/kanso-v08/dist-iteration12-rebuild`; keep the frozen review build unchanged.

## Deployment

Normal `docker compose build kanso` and `docker compose up -d --no-deps kanso` completed on **2026-12-04 at 23:32:31 UTC**. The container was recreated and became healthy.

- Port 4310 `/api/health`: HTTP 200.
- Original bind mount retained: `/home/nvidia/ping/kanso/data → /data`, read/write.
- Local workspace: ready, New Note visible, 12 script/style responses all HTTP 200.
- Public [Kanso entry](https://kanso.learning-shelf.workers.dev/?view=home): HTTP 200, no redirect, title **Kanso 登入**, **使用 Google 登入** visible.
- The public sign-in page uses one inline stylesheet and declares no external assets.
- No runtime errors, failed requests, or HTTP errors were recorded.

[deployment-result.json](deployment-result.json), [deployment-smoke-results.json](deployment-smoke-results.json), and [deployment.log](deployment.log) contain the actual results. [deploy.py](deploy.py) and [deployment-smoke.mjs](deployment-smoke.mjs) preserve the procedure. All iteration-owned verification and deployment workers completed; temporary fixture servers were closed.
