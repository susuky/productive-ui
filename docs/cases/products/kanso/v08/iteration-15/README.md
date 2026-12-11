# Kanso iteration 15 — keep the native canvas state and finish export in place

Iteration 15 addresses the six concrete Kanso findings from [daily cold review 13](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-final-cold-13/first-verdict.md). The review remains frozen at **88/100** for iteration 14. This document records implementation and verification; the next independent review owns the assessment of iteration 15.

The native canvas now restores its group selection after reload, labels excerpt framing as “聚焦卡片”, and exports editable files, PNG and SVG directly from Kanso's existing canvas menu.

## Findings, changes and observed results

| Review 13 finding | Iteration 15 change | Verification |
|---|---|---|
| A single selected group becomes several text selection boxes after reload | Persist and restore native selectedGroupIds and editingGroupId alongside selectedElementIds. For old saved views, recover a whole outer group only when every existing member was selected. | The same native group and manual 90% camera survive consecutive reloads. [Result](canvas-regression.json), [before](evidence/before-board-manual-reload-1440.png), [after](evidence/after-board-manual-reload-1440.png). |
| “Read card” actually frames an excerpt | Rename the visible action to “聚焦卡片” and the accessible action to “聚焦所選卡片”. Keep the adjacent “原筆記” action. | At 390px, focus the excerpt, open the complete source, return, and retain the reading context. [Focus](evidence/after-focus-card-390.png), [source](evidence/final-open-full-source-390x420.png). |
| Export opens another complete toolbar/menu system | Add native .excalidraw, PNG and SVG export actions inside the existing menu using the installed SDK's public APIs. | Three real downloads contain the canvas; camera stays unchanged and the drawing toolbar stays collapsed. Keyboard export also passes at 390 × 420. |
| Source H2 loses visual hierarchy in the excerpt | Add a thin native line under excerpt headings, using the existing heading position, rotation and group. | The fixture adds two lines. All 11 pre-existing objects keep exactly the same geometry, text and arrow bindings. |
| Empty tags occupy a separate row | Hide the empty row until editing or focus. Use the existing “編輯標籤” menu action. | Empty short note → menu → tags → save/reload → clear tags → blur: the row appears when needed and collapses when empty. |
| Explore repeats its title and search framing | Retain an accessible heading, remove the duplicate visual wordmark and describe the content input as filtering. | [Before](evidence/before-home-1440.png), [after](evidence/after-home-1440.png). The workspace command search remains available. |

## Native capabilities and preservation

The installed Excalidraw 0.18.1 SDK's types and implementation were inspected before changing selection or export. The implementation uses:

- Native selectedGroupIds / editingGroupId / selectedElementIds app state.
- serializeAsJSON for editable .excalidraw files.
- exportToBlob for PNG.
- exportToSvg for SVG.

The existing Excalidraw scene remains the source of truth. The heading decoration is a native line in the card's existing group. Existing cards are retained when their source text is unchanged, avoiding a fresh layout calculation during migration.

The strict scene comparison covers x, y, width, height, angle, points, startBinding and endBinding for every original object. It also covers text, originalText, fontSize, fontFamily and lineHeight for every original text object. All comparisons passed for the 11 original objects. The two added rules produce a 13-object exported scene. The manual camera stays at scrollX -148.49999999999991, scrollY 63.44444444444446 and zoom 0.9 through the reload and export checks.

The input scene is retained in [before-scene.json](before-scene.json); [fixture-canvas.json](fixture-canvas.json) contains its native content for an isolated reproduction.

## Matched views

Separate private workspaces receive the same 14-note synthetic seed, the same two source cards, original arrow bindings, legacy selected-element state and deliberate 90% view. The before server uses frozen iteration 14, and the after server uses frozen iteration 15.

| State | Iteration 14 | Iteration 15 |
|---|---|---|
| Home, 1440 × 900 | [Before](evidence/before-home-1440.png) | [After](evidence/after-home-1440.png) |
| Native group after reload, 1440 × 900 | [Before](evidence/before-board-manual-reload-1440.png) | [After](evidence/after-board-manual-reload-1440.png) |
| Existing canvas menu | [Before](evidence/before-board-export-menu-1440.png) | [After](evidence/after-board-export-menu-1440.png) |
| Export interaction | [Full native UI opened](evidence/before-export-full-ui-1440.png) | [Download in the Kanso menu](evidence/final-native-export-menu-1440.png) |
| Board, 390 × 640 | [Before](evidence/before-board-390.png) | [After](evidence/after-board-390.png) |
| Excerpt framing, 390 × 640 | [Before](evidence/before-focus-card-390.png) | [After](evidence/after-focus-card-390.png) |

The exact setup is recorded in [matched-views.json](matched-views.json). Formal screenshots wait for transitions and move the pointer off controls.

## Daily-flow regression and downloads

[verify-canvas.py](verify-canvas.py) checks native selection recovery, all original geometry/text/bindings, camera continuity, actual exports and the short-height keyboard/source path. Its final results are [canvas-regression.json](canvas-regression.json).

Actual downloads:

- [Editable .excalidraw](downloads/tidal-map.excalidraw): 13 objects, including the original bound arrow.
- [PNG](downloads/tidal-map.png): 864 × 369 pixels; visually inspected with the two cards, headings and connecting arrow.
- [SVG](downloads/tidal-map.svg).
- [Keyboard-triggered mobile SVG](downloads/mobile-tidal-map.svg).
- [Short-note Markdown](downloads/weekend-observation.md): edited paragraphs, heading and tags.

The menu's keyboard-selected SVG action is fully visible at 390 × 420. Export leaves the manual camera unchanged and does not expand the drawing tools.

Long and short writing were also exercised, with [events](events.json) and screenshots retained:

1. The long source starts with 11,972 characters. Append a natural 36-character observation. The original text remains intact; the saved source has 12,008 characters.
2. Navigate to chapter 35, open its source from the board, return and reload. The visible chapter anchor remains at y=110.65625.
3. Write a short note with paragraphs and a heading. Use real Home / Shift+End text selection, Ctrl+B and Ctrl+Z. Reload retains the text.
4. Add tags through the existing menu, save/reload, clear them and blur. The empty row collapses.
5. Export the short note to Markdown and inspect its text, heading and tags.
6. Exercise 320 × 568, 390 × 420, 390 × 640 and 1440 × 900. At actual text 200%, source paragraphs are 34px, H2 is 42.5px, and document width remains 390px.

Large text uses a generated verification stylesheet that doubles computed font sizes and pixel line heights. It does not change device scale or mutate the note's formatting.

Run the focused canvas regression against a new isolated workspace seeded with the supplied scene:

~~~sh
/home/nvidia/miniforge3/bin/python verify-canvas.py http://127.0.0.1:PORT before-scene.json /path/to/evidence
~~~

The functional run includes the edited long note; the matched before/after workspaces retain identical original source text.

## Source and deployment

Exactly three files changed: CanvasEditor.tsx, active-workspace.css and KnowledgeDesk.tsx. [source-before](source-before/), [source-after](source-after/) and [implementation.patch](implementation.patch) compare the exact starting files with the final files, preserving pre-existing repository changes.

The application production build and the normal Docker image build passed. [Build log](build.log), [Docker build log](docker-build.log).

Frozen builds:

- Before: /tmp/kanso-v08/dist-iteration14-final
- After: /tmp/kanso-v08/dist-iteration15-final

The existing docker compose build / up deployment completed successfully. The normal 4310 root and /api/health return 200, and the served entry matches the frozen build. The container still mounts /home/nvidia/ping/kanso/data at /data. Browser testing used private synthetic workspaces. The runner received HTTP 403 from the public workers.dev URL during its external check. [Deployment result](deployment.json), [log](deployment.log).

The repository documentation check reported two links in the concurrent plain-brief-gear study. [Repository check record](repository-check.json) contains the specific paths. Kanso compilation and its browser regression passed.

[provenance.json](provenance.json) records versions, fixture isolation and test methods. [cleanup.json](cleanup.json) records final process and credential cleanup.
