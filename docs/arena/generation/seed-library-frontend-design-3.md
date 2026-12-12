# Seed Library

## Inputs and delivery

I read candidate/TASK.md, candidate/lots.json, this run's run.json, and .artifacts/heldout-inputs/frontend-design/SKILL.md. I checked locally installed typefaces, Node, Playwright and Chromium. I reviewed my own rendered screenshots. The two original files in candidate are unchanged.

The app uses index.html, styles.css, library.js and botanicals.js. The illustrated packet and variety row share a botanical print, making it easier to distinguish the two tomatoes. A scrollable list keeps the selected lot and quantity controls in reach on short phones. Search changes the displayed count. Export always reads all six records. The handout log in localStorage supports repeated undo by original lot ID.

## Checks

Node Playwright with local Chromium and a temporary loopback static server passed at 1440×900, 390×640 and 320×480. I checked the six initial lots, keyboard selection of the second tomato, handing out three packets, rejection of zero, negatives, fractional, blank and excess quantities, giving all eight lettuce packets, disabled sold-out controls, reloading, filtered CSV download, two successive undos under a different search, no results and clearing, stepper controls, a 31-packet bean handout and page overflow. The downloaded CSV had a header and six records, with quoted Oakleaf, red, intact 紅莧菜 and changed packet counts. No page errors occurred.

At 320×480 I also exercised touch selection and undo and a keyboard-only trip to the last lot, entry, reload and undo. Screenshot review caught a spare mobile grid cell pushing the button below the quantity field. I removed it, added the variety count and kept the selected row in view after feedback appeared. A final browser assertion checked the last row clears the controls. Screenshots were temporary. Each test closed Chromium and the server in a finally block.

Testing covered local Chromium including touch emulation. Persistence is scoped to the browser origin. Python Playwright was absent, so I used installed Node Playwright. A file edit call took 30.7 seconds to return. Running test commands were drained by process ID. No interrupted jobs or restarts. Host generation seconds, tokens and cost are unavailable and remain null.

## Timing

Elapsed UTC wall time from the first WebCodex command to writing the builder report, including tests and tool waits. From 2026-12-12T07:05:52+00:00 to 2026-12-12T07:15:37+00:00 for 585 seconds.
