# Observing night

Run `observing-night-frontend-design-2` completed. Serve the candidate directory over static HTTP and open `index.html`. Run `node test.cjs` from the candidate directory with the host's installed Playwright and Chrome for the browser checks.

## Built

- Added `index.html`, `night.css`, `night.js`, `art.js`, `mark.svg` and `test.cjs`. The supplied task and seven-target sample remain unchanged.
- The left-hand observation panel keeps the selected target visible while the queue on the right retains the club’s order. On narrow screens the next target opens directly from the top of the queue. A native bottom dialog provides the same actions for any target.
- The design centers on an illustrated eyepiece. Indigo #111526 and blue slate #1c2238 frame pearl #faf5ef text, silver #b6bed6 metadata, amber #ffc795 next actions and sea green #85dec7 observations. The display serif distinguishes the night and object names from the humanist sans used for controls. I chose a single illustrated view and compact list over repeating object panels so all seven entries fit together on desktop.
- Search matches names and catalog IDs, tolerating spacing and apostrophe variations. Arrows move one position in the full list, including during search. Use Tab and Enter or Space on the buttons, or Alt plus Up or Down on a target row. Next up always follows the first planned entry. A result stays with its entry and exposes an undo action.
- Changes and multiline notes save locally as they are made. Download JSON exports the entire session, including synthetic and extra properties. Open night previews the replacement and asks for confirmation. An invalid file leaves the current data intact.

## Checks

- Node syntax checks passed for both browser scripts. The final Playwright suite passed in Chrome 152.0.7977.82 at 1440 × 900, 390 × 640 and 320 × 480 with fresh contexts. The narrow sizes used touch emulation.
- Checked initial order, both pairs of duplicate names, keyboard and touch moves, filtered reordering, results, exact multiline notes, corrections after reload, no matches, finishing the night and restoring a target. Checked control sizes and horizontal overflow.
- Compared downloaded JSON to the entire expected session while filtered. Opened files on separate fresh browser contexts, verified the full content after reload and exercised cancellation, invalid input and round trips with extra fields.
- Reviewed desktop and mobile screenshots of the initial, result and filtered views. Trimmed desktop bottom spacing and checked for page overflow across 16 widths between 320 and 1440 pixels. The test server and Chrome were closed. Temporary screenshots were removed.

## Scope

The eyepiece artwork is a decorative local canvas illustration with variable grain. The session uses the supplied minute estimates and metadata. Device handoff uses the exported JSON file. Browser checks used local Chrome rather than physical phone hardware. No external services or packages were added.
