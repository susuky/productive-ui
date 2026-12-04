# Kanso v0.8 — iteration 7: restored canvas and focused editor resize

The final candidate fixes the two observed return-and-resize paths. An unselected source card is fully visible after opening its original note, returning, reloading on desktop, and resizing to a phone. A focused document caret stays visible when the writing surface shrinks, with the selection and text unchanged.

The matched implementation replay passes **59/59 checks** on `/tmp/kanso-v08/dist-iteration7`; the same replay on `/tmp/kanso-v08/dist-iteration6` passes 45/59. The existing selected-card viewport regression also passes. [Raw baseline](baseline-results.json), [raw candidate results](regression-results.json), and [selected-card results](selected-card-regression/results.json) contain the measurements.

## Scope and provenance

Iteration 7 changes exactly these Kanso files:

- `src/components/CanvasEditor.tsx`
- `src/components/BlockEditor.tsx`

[refinement.patch](refinement.patch) is the incremental patch against copies of these two files taken immediately before iteration 7. The scoped dirty-file baseline and exact pre-edit files are retained in Productive UI's `.artifacts/v08/kanso-iteration-7/`. Concurrent work and the iteration 6 graph source are preserved.

The diagnostic references were the cold3 canvas-return and focused-editor evidence and its relevant replay pieces. The matched captures here use a separate synthetic workspace started through the normal `startKanso` helper, with temporary data and dynamically allocated loopback ports. Each run closes its browsers and removes its own temporary backend data. Reviewer workspaces, their services, and the frozen iteration 5 and 6 builds were left intact.

Fixture setup, measurement functions, and replay scripts are in:

```text
/home/nvidia/ping/productive-ui/.artifacts/v08/kanso-iteration-7/
  fixture.mjs
  measure.mjs
  replay.mjs
  preview.mjs
  runtime.json
```

## Canvas: the actual return path

The replay starts at 1440×960, inserts the real source document through the note picker, opens the original note, checks its exact note ID, title and body, returns with the app's Back button, and reloads while still on desktop. It then verifies that the saved card is **unselected**, before resizing to the target phone size.

The old resize handler treated any intersection between an unselected card and the available canvas as sufficient visibility. At 390×640 the card retained a thin visible portion, so it escaped the existing offscreen repair. At 320×568 the card crossed the old threshold and happened to fit correctly. This explains the width-dependent behavior.

### Matched geometry

Coordinates and dimensions are CSS pixels. The inserted card's world geometry remains 320×314.2 throughout each run.

| Viewport after desktop return and reload | Before: card position and painted size | After: card position and painted size | After: title / excerpt font |
| --- | --- | --- | --- |
| 1440×960 | x807.99, y401.90; 320×314.2 | x807.99, y401.90; 320×314.2 | 20 / 16px |
| 390×640 | x311.99, y406.90; 320×314.2; clipped at right and bottom | x35, y215.40; 320×314.2; fully visible | 20 / 16px |
| 320×568 | x16, y195.11; 288×282.78; fully visible | x16, y195.11; 288×282.78; fully visible | 18 / 14.4px |
| 390×400 | x120.14, y179; 149.71×147; fully visible | x120.14, y179; 149.71×147; fully visible | 9.36 / 7.49px |

At 390×640 the usable canvas is 390×419, from y163 to y582. The repair centers the complete card at its existing zoom of 1. The 390×400 surface is only 179px tall; fitting the entire 314.2px card produces a small overview at zoom 0.468. Reading that short-state excerpt uses deliberate zoom or the original-note action. The normal and 320px phone cases retain readable painted type.

### Fit and deliberate camera movement

Canvas resize now has two explicit behaviors:

- A camera positioned by insertion or Fit adapts to the new available surface. It fits selected elements when present and the preserved scene when nothing is selected.
- A camera moved by a pointer pan, wheel gesture, or zoom control keeps its world center and zoom during resize. That choice is saved alongside the existing camera preference and survives reload. The resize calculation uses the last applied dimensions.

Fit moves from the add menu to the existing toolbar as the familiar frame icon, named **顯示全部內容**. The toolbar stays 51px tall. At 320px, a selected card still exposes source, insert, add, Fit, drawing tools and canvas actions on one row, with 44px-high controls. The source label is **原筆記**, with the full accessible name **開啟原筆記** and the actual source title as its tooltip.

The first candidate exposed a 3px overflow in that source label at 320px. [Its raw results](first-candidate-results.json) and [screenshot](evidence/first-candidate-selected-320.png) record the failure. The compact label removes the overflow without another row or extra explanatory copy.

The replay performs an actual Space-drag pan and Control-wheel zoom, reloads, resizes, and invokes Fit again. All scene IDs, text, custom source metadata, and element geometry match the saved scene exactly within each run. The recorded world centers are:

| Case | World center before resize | World center after resize | Preserved zoom |
| --- | --- | --- | --- |
| 390px phone, manual camera | 449.77, 385.44 | 449.77, 385.44 | 1 |
| 320px phone, manual camera | 446.99, 383.50 | 446.99, 383.50 | 0.9 |
| Short phone, manual camera | 421.99, 366 | 421.99, 366 | 0.5 |

## Editor: visible caret without another keystroke

The fixture contains a real BlockNote document with eight long sections and a distinct final sentence. The replay focuses its end at 640px high, lets the native selection settle, enters a space to establish the writing position, then shrinks the viewport to 400px. It sends no input between the resize and either measurement.

The editor remembers whether the active caret was visible before resize. After layout settles, it scrolls only the actual document surface by the distance needed to reveal that caret. The bounds include the existing sticky formatting toolbar and the visual viewport. It reads the native selection through the editor view; it does not change the document or dispatch a new selection.

| Width | Caret before shrink, top / bottom | Before build at 400px | Candidate at 400px, within two animation frames |
| --- | --- | --- | --- |
| 390px | 503.86 / 526.86 | 503.86 / 526.86, below viewport | 360.86 / 383.86 |
| 320px | 504.03 / 527.03 | 504.03 / 527.03, below viewport | 361.03 / 384.03 |

The same coordinates remain visible after the 300ms settled capture. In the first shrink, the exact collapsed selection offsets stay at 103 for the 390px case and 107 for the 320px case. The replay also checks a 12-character noncollapsed selection, simultaneous width and height changes, and exact full document text before and after each resize.

Manual reading remains intentional: after scrolling away from the focused caret, another resize keeps the document scroll position at 3187px in the 390px case and 3888px in the 320px case. The offscreen caret is left where the reader put it. No selection or text changes occur.

## Evidence index

The screenshots are native browser captures of the product. Representative captures were viewed at native size during the refinement.

| Path | Before | After |
| --- | --- | --- |
| Desktop, original → Back → reload | [Desktop](evidence/before-canvas-returned-reloaded-desktop-390.png) | [Desktop](evidence/after-canvas-returned-reloaded-desktop-390.png) |
| 390×640, unselected saved card | [Clipped card](evidence/before-canvas-returned-reloaded-390.png) | [Complete card](evidence/after-canvas-returned-reloaded-390.png) |
| 320×568, unselected saved card | [320px](evidence/before-canvas-returned-reloaded-320.png) | [320px](evidence/after-canvas-returned-reloaded-320.png) |
| 390×400, complete-scene overview | [Short](evidence/before-canvas-returned-reloaded-short.png) | [Short](evidence/after-canvas-returned-reloaded-short.png) |
| 320px selected-card toolbar | [Original row](evidence/before-canvas-selected-320.png) | [Fit and compact source row](evidence/after-canvas-selected-320.png) |
| 390px focused editor at 400px high | [Caret below viewport](evidence/before-caret-390-400.png) | [Visible end of document](evidence/after-caret-390-400.png) |
| 320px focused editor at 400px high | [Caret below viewport](evidence/before-caret-320-400.png) | [Visible end of document](evidence/after-caret-320-400.png) |
| 390px noncollapsed selection | [Selection below viewport](evidence/before-caret-selection-390-400.png) | [Selection retained and visible](evidence/after-caret-selection-390-400.png) |

Additional captures cover explicit Fit, pan and zoom, reload of a manual camera, subsequent resizing, Fit recovery, manual reading scroll, and width changes. The observation names in the raw JSON match the screenshot names.

## Validation

| Gate | Result | Evidence |
| --- | --- | --- |
| Exact matched replay on iteration 6 | 45/59; 14 observed failures | [Baseline log](before-replay.log), [raw results](baseline-results.json) |
| Exact matched replay on final iteration 7 | 59/59; zero browser runtime errors | [Candidate log](after-replay.log), [raw results](regression-results.json) |
| Existing `tests/canvas-viewport.browser.mjs` | Visible after selected-card height change and reload; exact geometry; manual camera retained; zero browser errors | [Gate log](selected-card-replay.log), [results](selected-card-regression/results.json) |
| `npx tsc --noEmit` | Pass | [Build log](build.log) |
| Vite build to `/tmp/kanso-v08/dist-iteration7` | Pass | [Build log](build.log) |
| Scoped `git diff --check` | Pass | [Diff check](diff-check.log) |

The selected-card gate covers 390×640 → 390×360 → 390×640, immediate reload, and manual pan persistence. The new replay adds the unselected original-return path that produced the cold3 failure. Iteration 6 graph evidence remains in its original report; the final preview includes those graph fixtures on the current candidate.

### Replay commands

Run from `/home/nvidia/ping/kanso`. Each focused replay creates and removes its own data directory and random-port services.

```sh
node /home/nvidia/ping/productive-ui/.artifacts/v08/kanso-iteration-7/replay.mjs before /tmp/kanso-v08/dist-iteration6
node /home/nvidia/ping/productive-ui/.artifacts/v08/kanso-iteration-7/replay.mjs after /tmp/kanso-v08/dist-iteration7
```

Existing selected-card gate:

```sh
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration7 \
KANSO_EVIDENCE_DIR=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-7/selected-card-regression \
CANVAS_PHASE=after node tests/canvas-viewport.browser.mjs
```

The replay obtains scene state and DOM selection for measurement only. Source-card insertion, original-note navigation, Back, reload, selection, pan, zoom and Fit are exercised through the running UI.

## Retained review preview

One isolated candidate preview is retained at `http://127.0.0.1:33597`. Its source cards were inserted through the UI and returned from their original note before the setup browser was closed.

- Canvas: `/?note=i7-canvas-390`
- 320px canvas: `/?note=i7-canvas-320`
- Long document: `/?note=i7-source`
- Two-node local graph: `/?view=graph&root=i6-source&depth=1`
- Three-node local graph: `/?view=graph&root=i6-three&depth=1`
- Large local graph: `/?view=graph&root=i6-large&depth=1`

The current preview process is `a2ea44ff333947849f8196e8f793f30a` (PID 2268182); its private runtime file records the dynamic port and data directory. The previous iteration 6 preview is replaced by this one. Source edits are final at this handoff. The parent manages deployment and the fresh review workspace.

## Deployment observation

After source handoff, the parent completed the normal Docker build and `compose up --no-deps`, both with exit 0. The recorded service checks returned HTTP 200 for the production service at `4310/api/health`, production HTML at `4310/`, and the fresh review workspace at `4344/`. That separate review workspace serves frozen `dist-iteration7`.

Evidence: [Docker build](deploy-build.txt), [service start](deploy-start.txt), and [service checks](service-check.json).
