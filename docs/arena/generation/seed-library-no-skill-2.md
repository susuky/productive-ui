# Seed Library, run 2

## Inputs and submission

Read run.json, candidate/TASK.md and candidate/lots.json. The first shell command also looked for TASK.md one directory above candidate, where it was absent. Used the installed Playwright and Chromium runtime. Read back my own candidate/index.html, manipulated candidate/library.js and candidate/style.css, and loaded all four app files plus lots.json through the browser. I reviewed temporary screenshots from this run. No additional guidance was used.

The submission adds candidate/index.html, candidate/style.css, candidate/library.js and candidate/botany.js. The two original candidate files are unchanged. A local static server serves the app and data. A browser-local handout ledger stores the original lot ID for each event. The phone layout scrolls the inventory separately so the selected variety, stepper, handout and undo remain visible.

## Checks

Ran the app on a short-lived local HTTP server with headless Playwright Chromium 159.0.8154.6. The final run passed at 1440×900, 390×640 and 320×480. Checked viewport and inventory widths, action positions, page errors, and inspected screenshots.

- Checked the six radio choices, initial 107 packets and two tomato matches. Used Enter and ArrowDown to select Brandywine, increased quantity and gave two.
- Selected Oakleaf, red. Checked rejection of negative, zero, fractional, excessive and empty values. Gave all eight with Enter and checked the disabled action.
- Reloaded, checked 97 remaining, filtered to 紅莧菜, downloaded CSV, and compared all six data rows including the quoted comma, Unicode, IDs and packet arithmetic.
- Undid the lettuce handout while amaranth remained selected. Verified the original lot was restored. Tested no matches, clearing the search and another undo back to the initial total.
- Navigated from search to the last lot by Tab and arrow keys, checked the selected row position, then used Tab, 6 and Enter to give six amaranth packets. Confirmed nine left.

## Remaining issues and timing

No known failures in the tested flows. Testing used mobile Chromium viewports. Physical phone keyboards and other browser engines were not tested. Local records are scoped to the browser origin and app path.

Observed working interval was 552.62 seconds. Remote runner wall clock from the first shell command (date +%s.%N) to report creation (Python time.time), including queueing, retry and testing. One test launch hit the runner's process limit before starting. A retry succeeded. Servers and browsers closed after the tests. Exact host generation duration, token counts and cost were unavailable.
