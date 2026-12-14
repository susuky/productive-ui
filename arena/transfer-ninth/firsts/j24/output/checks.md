# Browser checks

Run the commands below from the run's root using the installed Node 24.15 and Playwright 1.65.2. All browser helpers close the browser and server when finished.

- `node output/check.mjs fresh` checks the three delivered sizes, real downloads opened as files, rendered glyph counts and positions, selected substrings, text preview and clipboard, zoom, persisted settings, the rendered interface audit and axe scoped to the export panel.
- `node output/exercise.mjs more` checks keyboard operation with an unfinished text draft, the downloaded row content for 24 setting combinations, named and neighboring drawings, phone touch strokes and scrolling, undo, redo, and both 200% text settings.
- `node output/recovery.mjs` exercises real clipboard selections with an active canvas selection and retries after simulated Blob URL and clipboard preparation failures.
- `bash output/run-native.sh` runs the original 28 desktop tests. The copied spec changes the test import to the installed playwright/test package. The config selects the local browser and temporary loopback server.

## Observations

The final results are in final.log, replay.log, recovery.log and upstream-final.log. The original working flow is recorded in native.log. The first phone layout comparison is frame-a-320.png and frame-b-320.png. The white artboard shows exactly where the drawing ends. Fit keeps its full silhouette visible. The 2× view scrolls independently.

The early file reader was blocked by its own offline routing rule. It now permits only the downloaded local file in that tab. Another run exposed competing clipboard actions in parallel contexts and an invalid SVGRect test call. The checks were staggered and use DOMRect instead. Inspection of checked-opened.png then exposed collapsed spaces and stretched box glyphs despite correct text values. Setting preservation directly on every text row repaired both the preview and the downloaded file. See final-opened.png.

The first longer route check timed out on a URL glob and the instantaneous touch stroke produced no box. It now matches the route and uses continuous touch moves. The second run compared empty source lines against the editor's full-width space-padded rows and read immediately after tapping. It now compares the native rectangular drawing and waits for the visible preview. The 200% layout clipped a select value on the short phone. The controls now stack as their font grows. A filename with an ampersand was URL encoded, so the final version uses the original saved name. Earlier logs and initial artifacts are retained alongside the corrected runs.

Two preliminary environment probes found no Python fontTools and no exported playwright/cli module path. Native browser font measurements and the installed Playwright package executable were used. No outside services were required.
