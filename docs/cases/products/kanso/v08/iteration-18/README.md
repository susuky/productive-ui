# Kanso 18 — targeted remediation

The frozen frontend is deployed at http://127.0.0.1:4310/ and preserved at /tmp/kanso-v08/dist-iteration18-final. The original independent verdict remains unchanged; this phase adds no scores.

## Changes and observed results

| Observed issue | Change | Rendered evidence |
| --- | --- | --- |
| Original authored native board reopened as an empty phone viewport | Camera initialization waits for actual native scene data; automatic views frame content when the viewport changes | before-board-phone-reopen.png → after-board-390x640.png |
| Long board title and tools consumed narrow canvas | The existing compact tab/title arrangement covers phone widths | before-board-320x568-2x.png → after-board-320x568-2x.png |
| Enlarged list titles, excerpts and timestamps overlapped | Virtual rows measure rendered copy height; navigation/header controls grow with text and metadata can wrap | before-long-note-1440x900-2x.png → after-long-note-1440x900-2x.png; before-all-notes-desktop-2x.png → after-all-notes-desktop-2x.png |

All named files are in [the evidence directory](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-18). Board and prose have matched original-data captures at1440×900,390×640,320×568, and390×420. Computed font and line-height samples were taken independently before doubling absolute pixel values.

## Camera and native continuity

A real80% zoom retained its zoom and scene center through immediate desktop-to-phone resize/reload. Desktop canvas1223×742 used scroll152.875/92.75; phone320×406 used−411.5/−117.25. Both centers are611.5/371. A deliberate pan into empty canvas retained that empty scene center on reopening.

The camera dimensions now describe the last applied camera. This fixes the observed pagehide race that had saved old scroll values with new host dimensions. Earlier automatic-camera and manual-camera failures remain in the candidate evidence.

The original authored sticky retained its text, geometry, colors and native bindings. Native edit followed by visible Undo restored the same authored state. Native export normalized an empty text boundElements field from null to[]; that exact difference and the unchanged authored fields are recorded in actual-export-inspection.json.

A newly created native sticky saved and reopened on phone. Its actual downloaded .excalidraw file was imported into a different new board and reopened at320px. All eight displayed export formats produced files: native, PNG, SVG, HTML, PDF, Markdown, ZIP and JSON. PNG/SVG/HTML/PDF reopened in the browser; Markdown/JSON/ZIP were opened and inspected. Original downloads and reopening screenshots remain intact.

## Delivery and preserved attempts

The four changed frontend files, [change.patch](change.patch), source-before/, source-after/, [source-freeze.json](source-freeze.json), [checks.json](checks.json), and [provenance.json](provenance.json) are frozen. Production build/type checking exited0. The repository check exited0 with archived-link warnings retained.

Preserved probes include an Enter key replacing selected native text (then restored with Undo), selectors treating export links as buttons, and an SVG document lacking an HTML body. Corrected actions and their original failed records are both retained. The first deployment entry rename lacked directory-write permission for the container's default user; the authorized frontend replacement completed under the container root user. Backend container, PID, start time, environment and data mounts all match the predeployment state.

Served entry HTML matches the final build. Entry JS/CSS, native CanvasEditor, service worker and referenced assets return200. Old assets remain. The worker exited0 and all owned contexts/fixture servers closed; shared services remain available.

[Neutral setup and authored data initialization](fixture-setup.md) use fresh note/board IDs, supplied plain text, the actual native file and a camera JSON value. No previous reviewer profile is required.
