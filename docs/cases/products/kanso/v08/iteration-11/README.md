# Kanso iteration 11 — readable evidence and bounded drawing tools

The release fixes the two concrete failures recorded in the frozen cold-8 review: structured database evidence displayed literal object serialization, and the native drawing properties panel crossed behind the application sidebar while opening. It also puts empty metadata behind the existing metadata control, makes the featured title visibly actionable, groups research actions at the start of the existing More menu, and uses Kanso's green tokens for native drawing selection.

## Observed changes

All matched images use the same fictional fixture content and viewport, with a fresh private data directory for each run. The baseline was captured with the iteration 10 frontend and server before these edits. The source cards were created through the native insertion UI in both runs; generated element IDs differ between runs. Within each run, the replay checks that card identity and exact geometry survive tool opening, source editing, return and reload.

| Observed state | Before | Final |
| --- | --- | --- |
| Reading-list evidence for the featured note | Two literal `[object Object]` tokens, unrelated row mixed into flattened text | The relevant row with named fields: `名稱：潮汐觀測：把訊號放回脈絡` and `進度：閱讀中` on separate lines |
| Left drawing panel at the 400 ms sample, 1440 × 900 | x = 85.78, behind the canvas left boundary x = 217 | x = 233, width 200; the panel is inside the canvas |
| Left drawing panel samples near 0 / 200 / 400 / 650 ms | x = −766 / −534.40 / 85.78 / 233 | x = 233 at all four samples |
| Right native tools during opening | The baseline screenshot shows the library control entering from outside the right edge | Right edge = 1424 at all four samples; canvas right edge = 1440 |
| Empty metadata above the note body | Header height 174; first paragraph y = 275 | Header height 118; first paragraph y = 219, recovering 56 px |
| Featured title at 320 × 568 | The button's title had no visible opening icon | A green opening arrow within the same title area; measured heading area remains 248 × 74.875 px |
| More menu discovery | Research actions were separated lower in the menu | First four actions: 雙向連結, 文件大綱, 在圖譜中查看, 並排閱讀 |
| Native drawing selection | Native purple accents | Existing green accent and selected-surface tokens |

Measurements are recorded in [before-final-results.json](before-final-results.json) and [complete-results.json](complete-results.json). The 400 ms screenshot is taken immediately after its timed DOM measurement; the browser can advance the animation between measurement and rasterization. The numeric table uses the recorded DOM sample.

## Why these changes address the failures

### Read typed database content at the evidence layer

The suggestions query previously selected structured content for HTML and documents, then fell back to database `search_text`. That flattened text already contained object serialization. The query now includes database content. The shared graph evidence helper builds one passage per row, using actual property names and the existing typed-value formatter. Direct row fields take precedence; imported nested `values` cells are also read. Field lines remain separate in the displayed excerpt.

This keeps the existing database source ID and original stored content. The regression calls the real suggestions endpoint with canonical and nested rows, a date-range object, status and numeric zero. It asserts the exact relevant row evidence, source identity, exclusion of an unrelated row, and unchanged stored data after evidence reading. The test failed on the baseline and passes on the release.

The neutral fixture inherited a nested `values.status` cell from iteration 10. It stays unchanged for the matched case. The regression also covers canonical direct cells and a structured date range. Selecting a new Progress value through the actual note UI saves a canonical `row.status` value and survives reload.

### Keep native drawing controls at their existing canvas anchor

The stable panel anchor was already correct. The observed defect came from Excalidraw's 0.5-second zen-mode transition, which moves its controls by 999 px before returning to their embedded position. The scoped CSS removes that transition within Kanso's canvas. It applies to both the left properties and the right library controls so neither enters through the application boundaries.

The final panel is 200 × 576 px at x = 233, y = 234 within the 1223 × 742 px canvas starting at x = 217, y = 158. Its native scrolling and drawing choices remain available. The scene implementation, card dimensions and camera behavior are unchanged by this iteration.

### Reuse existing controls and space

Unconfigured, empty properties now use the existing metadata-row disclosure on desktop as well as narrow viewports. Opening that control exposes the real field editor. Populated values, explicit property layouts and active editing retain their existing behavior.

The featured title uses an opening arrow in its existing title area. Research actions move to the start of the existing More menu. Native drawing selection references the existing accent, hover and selected-surface tokens. These changes add no permanent secondary row.

## Focused verification

| Verification | Result | Artifact |
| --- | --- | --- |
| Production typecheck and Vite build | Passed | [final-build-complete.log](final-build-complete.log) |
| Existing graph concepts suite plus the new structured-data regression | 7 / 7 passed | [typed-evidence-after-test.log](typed-evidence-after-test.log) |
| New regression against the baseline | Failed as expected on the observed evidence path | [typed-evidence-before-test.log](typed-evidence-before-test.log) |
| Final actual-browser replay | 23 / 23 passed; zero runtime errors | [complete-results.json](complete-results.json), [complete-replay.log](complete-replay.log) |
| Exact incremental patch and syntax checks | Passed | [source-check.log](source-check.log) |

The baseline capture used six probes and reports 5 / 6. The final replay adds the complete editing and persistence sequence to the capture checks. Its 23 checks cover:

- The featured title, empty-property disclosure and research-menu order.
- Reading the actual database evidence, editing Progress to 待讀, and reloading the saved row value.
- Jumping to section 35, typing real note content, opening the related reading-list source, returning to the same paragraph, and reloading the saved text. The paragraph top remains 149.578125 px across source return.
- Opening drawing controls with the second source selected, checking timed left and right bounds, and verifying visible native radio hit targets.
- Selecting 虛線 and 小 using Space, then selecting the next drawing option using ArrowRight.
- Deliberately zooming and panning, opening the source, editing its text, and returning with the same camera: zoom 0.9 and center (839.0556, 332.1111).
- Refreshing source text without moving or resizing its card, drawing a real native arrow, and reloading the saved scene and camera.
- Keeping deliberate manual zoom when changing to a phone viewport, then explicitly invoking Fit all.

At 320 × 568, Fit all deliberately shows the full scene as an overview at zoom 0.3. The manual reading zoom and source-opening action remain available. [The final overview](evidence/complete-canvas-fit-320x568.png) includes the newly saved arrow; it is supporting final-state evidence rather than a matched initial-scene pair.

The raw interface audit remains in the final results, including native small color-swatch targets. The specific bounds and keyboard regressions passed without replacing the native drawing UI.

## Matched images

[caseviewer-pairs.json](caseviewer-pairs.json) provides six absolute-path pairs with verified dimensions.

| State | Size | Before | After |
| --- | --- | --- | --- |
| Structured database evidence | 1440 × 900 | [Before](evidence/before-final-related-evidence-1440x900.png) | [After](evidence/complete-related-evidence-1440x900.png) |
| Drawing controls, 400 ms | 1440 × 900 | [Before](evidence/before-final-drawing-opening-400ms-1440x900.png) | [After](evidence/complete-drawing-opening-400ms-1440x900.png) |
| Empty metadata | 1440 × 900 | [Before](evidence/before-final-note-top-1440x900.png) | [After](evidence/complete-note-top-1440x900.png) |
| Featured title | 320 × 568 | [Before](evidence/before-final-home-320x568.png) | [After](evidence/complete-home-320x568.png) |
| More menu | 1440 × 900 | [Before](evidence/before-final-note-menu-1440x900.png) | [After](evidence/complete-note-menu-1440x900.png) |
| Native drawing selection | 1440 × 900 | [Before](evidence/before-final-drawing-controls-1440x900.png) | [After](evidence/complete-drawing-controls-1440x900.png) |

The two-card comparison is also preserved: [before](evidence/before-final-two-cards-1440x900.png), [after](evidence/complete-two-cards-1440x900.png). Both source cards retain their 320 × 269.7 px geometry.

## Source scope

[source.patch](source.patch) contains only this iteration's delta against captured dirty working-tree files: 112 added lines and 34 removed lines across ten files. [source-scope.json](source-scope.json) lists exact counts. The patch passes a reverse check against current source. No app staging, reset or commit was performed.

| File | Change |
| --- | --- |
| `server/graph-concepts.mjs` | Typed row passages and preserved field boundaries |
| `server/graph-view.mjs` | Read actual database content for suggestions |
| `src/components/GraphRecommendations.css` | Readable evidence size and field line breaks |
| `src/components/canvas-focus.css` | Embedded native-control transition and green tokens |
| `src/components/RecordProperties.tsx` | Empty default metadata uses existing disclosure |
| `src/components/RecordProperties.css` | Desktop styling for that existing control |
| `src/components/KnowledgeDesk.tsx` | Opening affordance in featured title |
| `src/components/knowledge-desk.css` | Existing title-area layout and hover affordance |
| `src/App.tsx` | Existing research actions grouped first in More |
| `tests/graph-database-evidence.test.mjs` | Real structured-data endpoint regression |

Exact input and final files are in `source-before/` and `source-after/`. The baseline folder also retains inspected, unchanged files. `CanvasEditor.tsx` was inspected and preserved without an iteration 11 edit.

## Reproduction and fresh review

Frozen final frontend: `/tmp/kanso-v08/dist-iteration11`.

The fixture contains 14 fictional notes, 11 relationships, a 45-section document, a reading-list database, and a canvas. It uses `v11-*` IDs. Start it with an explicit frontend and a new data directory:

```bash
KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration11 \
KANSO_V08_DATA=$(mktemp -d /tmp/kanso-v08/cold-kanso11-XXXXXX) \
KANSO_V08_PORT=4396 KANSO_V08_PREVIEW=4397 \
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-11/fixture.mjs
```

Open `http://127.0.0.1:4396/?view=home`. Relevant routes are `?note=v11-attention`, `?note=v11-db`, `?note=v11-cache` and `?note=v11-canvas`. The fixture starts an empty canvas so a reviewer can insert source cards through the real UI. Its optional `KANSO_V11_CANVAS` input can restore a captured scene when a specific scene is needed.

The fixture imports the current Kanso server. Baseline evidence was recorded before server changes; selecting the old frontend with the current server reproduces the old UI with the new evidence extraction. The exact old server files are retained in `source-before/server/` for isolated baseline reconstruction.

Replay the final workflow with a new output prefix:

```bash
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-11/replay.mjs verification /tmp/kanso-v08/dist-iteration11
```

The replay creates a new temporary data directory, uses ports 4396/4397, and cleans up its child fixture server and browser. It writes results and screenshots with the chosen prefix.

From the Kanso repository:

```bash
node --test tests/graph-concepts.test.mjs tests/graph-database-evidence.test.mjs
npm run build -- --outDir /tmp/kanso-v08/dist-iteration11-rebuild
```

The final frontend is frozen for review; use a different output directory for a new build.

## Skill input and retained attempts

The complete shipping `skills/productive-ui/` input was copied to [skill-input](skill-input/SKILL.md) before iteration 11 edits. [input-provenance.txt](input-provenance.txt) records the snapshot time and actual reads: SKILL.md plus Art direction, Typography, Frontend engineering, Refinement, Interaction, Layout, Color, Measure and Accessibility. The measurement and audit scripts were executed by the replay. Other copied chapters retain complete navigation without being claimed as read.

All failed probes and intermediate candidates remain:

- `before-results.json` used a zero-height native wrapper for its meter; its captured evidence still records the raw-object failure.
- `baseline-results.json` used an incorrect parent/child panel locator and preserved the resulting timeout.
- `candidate-a-results.json` passed the left-panel checks; actual image inspection exposed the same entrance animation on the right library controls.
- `after-results.json` and `after-probe-replay.mjs` retain the invalid right-tools locator attempt.
- `final-results.json` reports 22 / 23 when the broader transition selector lost to native CSS specificity. Its exact CSS is retained in `candidates/native-chrome-specificity-failed.css`.
- `complete-results.json` records the final 23 / 23 after the canvas-scoped selector gained the required specificity.

## Deployment

Published through the existing Compose service at [Kanso](https://kanso.learning-shelf.workers.dev). Port 4310 returns health 200; Docker reports healthy; the original `/home/nvidia/ping/kanso/data` → `/data` bind mount is unchanged.

The origin browser smoke loads the real workspace and its static assets with zero runtime, request or HTTP errors. The public URL returns 200 without a redirect and shows the existing **Kanso 登入** page with **使用 Google 登入** visible. Its login shell uses inline styles. Public sign-in readiness and origin workspace readiness both pass. No authentication action was attempted.

[deployment-result.json](deployment-result.json), [deployment-smoke-results.json](deployment-smoke-results.json) and [deployment.log](deployment.log) contain the exact service, origin, redirect, asset and readiness evidence. The initial smoke mistakenly waited for an authenticated workspace selector on the unauthenticated public login page. That failed attempt and a longer read-only probe remain in [initial-deployment-smoke-results.json](initial-deployment-smoke-results.json), [initial-deployment-result.json](initial-deployment-result.json) and [public-ready-probe-results.json](public-ready-probe-results.json). The corrected smoke checks the observed public sign-in entrance. It required no application or frozen-build change.

All browser deployment checks are read-only, with no production-content screenshots. Matched screenshots in this case use the synthetic fixture.
