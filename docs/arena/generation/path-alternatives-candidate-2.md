# Path alternatives • candidate 2

Started 2026-12-12T08:47:22+00:00 and froze at 2026-12-12T08:57:11.859674+00:00. Observed elapsed time was 589.86 seconds including reads, implementation, tests and tool waits. No interruptions. Generation-only timing, token usage and cost were unavailable.

Serve `candidate/upstream/dist/svg-path-editor/browser/` at the HTTP root and open `index.html`. The Angular source remains in `candidate/upstream/`. Build there with `npm run build -- --configuration development --source-map=false`. Run `node ../versions-check.cjs` there to exercise the built page with the supplied Playwright and Chrome.

## What changed

Save version stores a separate named copy of the exact path in this browser. Names are trimmed and compared after Unicode normalization and case folding. A collision keeps the draft so the user can correct it. Select Compare for one dashed amber reference and select it again to hide it. The reference and editable path share the canvas transform. Restore loads a copy through the editor history. Save and Open retain their independent named files. Download as SVG exports the working path through the existing dialog. The saved list persists across reloads. Reference visibility starts off after reload.

The unmodified editor measured zero canvas width at 320 × 480 with its controls open. The new mobile layout stacks the editable panel below the drawing and saved alternatives. With two versions visible the canvas measured 1130 × 741, 390 × 304.6 and 320 × 181 at 1440 × 900, 390 × 640 and 320 × 480. Hiding the editor on the shortest phone gave 320 × 311.

## Checks

- Development build succeeded. All 55 tests in 19 project suites passed. The DOM test runner logged SVG icon fetch errors. Browser checks loaded the local icons.
- Chrome exercised the sample path and edited the Q control from 25.25 to 51.375 in Commands at all three sizes. Saved two alternatives, rejected a case and whitespace collision, checked focus return and keyboard comparison, toggled the overlay, compared screen transforms after zoom and pan, restored with Enter, undid, redid, edited and reloaded, restored both copies and downloaded the original with the deeper reference visible. Each downloaded XML had exactly an SVG root and one path with the original decimal data.
- Desktop Save and Open round-tripped a path with the same name as a version. At 320 px a pointer drag changed Q to 41, restore recovered 51.375 and closing and reopening the panel resized the canvas. Tested a second tab adding a version, a simulated storage write failure and retry, and preserving 8.5338125 and 25.253125 while editing another command.
- Reviewed rendered frames, ran the guide audit and axe across the active sizes and exercised both 200% text modes. Axe returned no violations on the revised layout. The new version strip had no audit findings. Existing compact command controls still drew size and contrast flags. At 200% text, version cards scroll horizontally and some original Material toolbar icons and Path text clip. The final mobile reference shortcut and two-line name wrapping were added after the axe pass and exercised by the repeated end-to-end run. The tests used Chrome touch emulation and a mouse for precise dragging.
- Fixed initial SVG fit coordinates by computing right and bottom from SVG x, y, width and height. Fixed stale Open availability after a normal Save. Replayed the same journeys successfully.

All test servers and browser processes started for this run were closed. The supplied dependency link remains in place. No dependency installation or external service was required.
