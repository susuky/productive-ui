# Kanso v08 iteration 16

This candidate repairs the operated daily-workflow findings from the frozen daily-final-cold-15 review. The first verdict, criterion ledger, and Phase 1 provenance remain unchanged. This report does not assign a new score.

## Result and cause

A manually selected board card remains fully visible when the desktop viewport shrinks to a phone. Its **110% manual zoom remains 110%**, including after reload. The resize rule first preserves the existing world-space center. It changes the scroll position only when a selected object's previously visible center would produce a clipped selection in the smaller viewport. It never changes zoom or native element coordinates. With selection explicitly cleared, the world center stayed exactly `(561.5, 318.0)` across the subsequent 390-to-320 resize. The measured states are in `camera-continuity.json`.

This separates a viewport adaptation from a user's camera choice. A manual zoom is retained; an active selection supplies a useful visible center only when the smaller viewport needs it. Explicit deselection removes that reason to recenter. The new default drawing style applies before stored preferences, so the stored preferences win.

## Menus and appearance

The desktop knowledge desk has one visible search input. The workspace-wide shortcut remains available. The existing More menu groups organization and workspace/display operations, while the primary note actions remain directly available.

A shared `NoteExportMenu` is used by both the document More menu and the board More menu. Either entry offers native Excalidraw, PNG, SVG, PDF, HTML, Markdown, ZIP, and JSON for a board. Export controls stay inside these existing menus. The menu scrolls within the available viewport, including 390 x 420, 320 x 568, and actual doubled text.

System-generated underlines under card headings are removed. The source link affordance retains its native behavior and now uses the product palette through the existing pinned Excalidraw adapter. Saved object strokes are untouched. A source refresh also retains an existing card's stroke, roughness, background, font, and roundness instead of replacing those choices with new defaults.

A newly drawn arrow used `#526b5e`, width 1, roughness 0. The original arrow retained `#1e1e1e`, width 2, roughness 1. I then changed the new arrow through native controls to red `#e03131`, width 4, roughness 2 and reloaded: both the object and the current drawing preferences retained those values. The temporary test arrow was then deleted through the native editor. Final exports contain the original 11 active elements, with every original position, dimension, text, line, and manual style preserved. `after-new-native-style.excalidraw`, `after-manual-style-reload.excalidraw`, and `preserved-native-elements.json` record this sequence.

## Useful exports

Inspecting the actual downloaded files revealed a further defect: the old generic PDF/HTML/Markdown path printed a board's scene JSON as document content. The first unsuccessful documents are retained as `probe-before-document-fix.*`.

Board PDF now uses a high-resolution rendering of the actual scene through the existing PDF service. The result is a readable one-page landscape A4 document. HTML contains a standalone SVG of the board. Markdown exports the original unwrapped text and card headings. Native Excalidraw and JSON retain the editable structure; PNG and SVG use the native exporter. ZIP still includes the note, documents, versions, and workspace metadata.

## Operated evidence

All screenshots and downloaded files are under `evidence/v08/kanso-iteration-16/` at the repository root.

| State | Before | After |
| --- | --- | --- |
| Desktop desk | before-desk-desktop.png | after-desk-desktop.png |
| Same native board | before-board-desktop.png | after-board-desktop.png |
| Selected board after manual desktop pan/zoom | before-board-selected-manual-desktop.png | after-board-selected-manual-desktop.png |
| Selected board after resize to phone | before-board-selected-phone.png | after-board-selected-phone.png |
| Editable scene | before-board.excalidraw | after-board.excalidraw |

The final downloads are `after-board.excalidraw`, `.png`, `.svg`, `.pdf`, `.md`, `.html`, `.zip`, and `.json`; `downloads.json` records their suggested filenames and actual sizes. PNG is 914 x 422. SVG uses a 914 x 422.65 view box. The PDF was rendered and inspected as `after-board-pdf-page1.png`. Markdown contains both card headings and unwrapped source text. HTML includes the SVG. ZIP was opened and its entries inspected. Original active element geometry and styles were compared directly, with no differences across the 11 retained elements.

The same menus were operated at 390 x 420 and 320 x 568; the last export remained reachable. Actual doubled text reached a computed 26 px for the JSON menu item, and the menu could still scroll to it. See `after-native-exports-short-bottom.png`, `after-global-exports-narrow-bottom.png`, and `after-global-exports-text200.png`.

The home query found the existing synthetic N2 field note. A new sentence was inserted through the editor and remained after reload (`after-find-idea.png`, `after-short-note-reload.png`). Existing long notes, card source text, and the original board were retained.

TypeScript, the production Vite build, and the production container build completed successfully. Logs are in the evidence folder. The normal 4310 deployment retains `/home/nvidia/ping/kanso/data` mounted at `/data` and the existing runtime environment. `deployment.json` records the deployed entry and preserved mount. The old image is tagged `kanso:daily-v08-iteration15`; the old frontend build remains `/tmp/kanso-v08/dist-iteration15-final`.

## Source and probe provenance

`source-before/`, `source-after/`, `source-manifest.json`, and `implementation.patch` contain the exact iteration delta. `NoteExportMenu.tsx` is explicitly represented as a new file. Existing unrelated dirty work remains in place.

The homepage initially resumed the last board rather than opening the desk; the existing Explore Workspace button was used before the matched desk capture. The search input is a text input, so the initial searchbox-role probe was corrected to the visible placeholder. The drawing toggle's accessible label differs from its title; the corrected probe uses its accessible label. Escape initially closed only the inner export submenu; subsequent probes inspected the native open state before toggling. Explicit native Escape cleared selection before testing deselected resize. The initial PDF result was a real product defect and was repaired before final export inspection.

The frozen first verdict remains separate from this implementation. A new independent reviewer should use the running products and the neutral fixture setup before reading this report.

`matched-evidence.md` presents paired images. `finding-closure.json` maps every original deduction to its operated repair; existing manual drawing styles are explicitly preserved.

## Final repository gate and freeze

The required repository check ran and exited 1. Its failures are unrelated review-index and archived snapshot relative links outside these product changes; the complete output is `repository-check.txt` in the evidence folder. Product TypeScript/build checks and operated workflows are recorded above. No check failure was relabeled as a pass.

Candidate freeze: 2026-12-05T06:18:56.544940+00:00. The next independent review should start from `fixture-setup.md`.

Worker cleanup observation: all owned contexts and servers closed, with no owned servers remaining. The worker outer finally then attempted a second Playwright close and exited 1 (event loop already closed). Final worker cursor: 326344. `cleanup.json` records this exact result.
