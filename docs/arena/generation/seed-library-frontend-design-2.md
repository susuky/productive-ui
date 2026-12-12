# Seed Library

## Product

The inventory pairs each variety with an original botanical print. A matching packet identifies the selected lot at the handout desk. On short phones, a fixed lower section keeps the quantity, handout, and last transaction within reach. The six varieties fit on one screen at 390×640. At 320×480 the list scrolls independently.

The ledger stores individual handout events in localStorage. Undo removes the last event regardless of the visible search. Stock and full CSV data come from the original lots and the same event list. The local service worker caches the app for offline reload.

## Inputs and files read

- Assigned fixture files candidate/TASK.md and candidate/lots.json, plus run.json for submission metadata.
- Assigned guidance .artifacts/heldout-inputs/frontend-design/SKILL.md and WebCodex task-operation guidance from the connector skill.
- My own candidate/index.html, library.css, library.js, prints.js and offline.js during implementation or browser checks. Tests ran with the provided Playwright Chromium installation via Node. No package installation or remote assets.
- Reviewed temporary Chromium screenshots at each requested viewport, including the bean handout and the short-phone validation state. Removed the test screenshots after review.

## Checks

Final Playwright runs passed on a loopback static HTTP server at 1440×900, 390×640 and 320×480. Each size ran in a separate browser context. No page errors were observed.

- Verified six choices, 107 starting packets, body within viewport, and all rows in view at both larger sizes.
- Selected both tomatoes by accessible radio name. Searched for tomato, used Tab and ArrowDown to select Brandywine, then Tab and Enter to submit the quantity.
- Rejected zero, negative, fractional, excessive and empty quantities while retaining all 107 packets. Handed out 3 Brandywine and then 2 Dragon's Tongue packets using the stepper.
- Downloaded a CSV while filtering for dragon. Verified seven lines, both changed counts, quoted Oakleaf, red and the Chinese variety name.
- Waited for service worker readiness, put the browser offline and reloaded. Verified 5 given, undid the bean handout under a basil search, then undid the tomato handout under a bean search. Gave all 32 bean packets, checked the disabled action, and undid.
- Checked the empty search, clear action, and direct selection of 紅莧菜.

## Observations

One screenshot command hit the runner's process limit before launch. The next combined test used a temporary in-process HTTP server which closes with the browser. An early test compared the centered desktop body's width for equality with viewport width. Corrected the assertion to check for overflow, then reran the suite. No test server left running.

No known outstanding issue in the tested flows. Offline reload requires one successful load in a service-worker-capable context such as localhost. Browser tests used viewport emulation. Physical device keyboards were not exercised.

## Timing

548.295 seconds from 2026-12-12T06:18:37.034+00:00 to 2026-12-12T06:27:45.330+00:00. Runner wall clock from date -u +%s.%N in the first fixture command to Python time.time() immediately before writing builder-report.md. Includes design, implementation, waiting, process-limit interruption and tests. Host generation duration, token counts and cost were unavailable and remain null.
