# Crumb Saturday pickups

Open candidate/index.html directly or serve candidate/ as a static folder. The browser reads the existing crumb_pickup_v1 batch first. The direct-file path includes the supplied sample in the HTML. A local HTTP launch uses orders.json. For a shift handoff, use Download all orders, then Open JSON in the receiving browser and confirm the replacement.

## Design

I reproduced the original all-lines collection on CR-103, then drew two short-phone alternatives using its real quantities. I paired the second version's punched receipt marks with the first version's explicit counts. The pine list and golden ticket link each name to a time and ID, with evergreen line actions and a single full-order action. Original rye, bun and tart drawings identify day totals across searches and filters. I chose a split view on desktop and a list with a return action on phones. I shortened the mobile receipt so CR-103, its two-line note, both products and the remaining-order action fit a 320 by 480 viewport. If completion removes an order from the filtered list, the phone returns to the remaining matches.

A pickup records the old collected amounts for affected lines in one local history entry. Undo retains subsequent ordered-quantity corrections. An order may be corrected to zero if nothing went out. Import resets the local undo entry. The exported batch contains every original field, including notes and IDs.

## Observed checks

- The original inputs and first design studies are in original/ and first-look/. The compact header initially exposed a back action on the list with low contrast and hid the accessible heading on detail. The issue/ captures preserve that pass. I corrected the state, accessible names and heading, then replayed the same checks.
- looks.mjs and browser.mjs ran local Chrome with Playwright at 1440 by 900, 390 by 640 and 320 by 480. List, Alex selection, pickup dialog and partial result passed the installed rendered audit and axe with zero findings or page overflow. The 320 result also passed both 200% text modes. See checks.json and the corresponding PNGs.
- walk.mjs covered pre-saved edits, duplicate names, combined search and status, touch at the row edge, refusal of blank, fractional, negative, excess and below-collected quantities, repeated partial pickup, whole-order collection, reload and undo, correction preservation and a simulated localStorage write failure followed by retry. It compared the native download to all expected records including hidden orders and continued via keyboard in a new browser context after importing and reloading. It also opened index.html directly. See walk-results.txt and transfer.json.
- Each local server and browser closed after its run. No outside service, independent reviewer or external worker participated. Testing used Chrome with simulated touch. Other browser engines and physical devices were outside this run. The direct-file sample is a static copy of the supplied batch.

## Files

candidate/index.html, style.css, app.js and art.js implement the interface. The supplied candidate/TASK.md and candidate/orders.json remain unchanged. All test files are outside candidate/.

## Elapsed time

2026-12-12T12:17:59.104Z to 2026-12-12T12:27:43.679Z · 584.575 seconds · 0 seconds over budget. Remote runner UTC wall time from pre-read start to first submission freeze, including design, coding, checks, queue waits and report. Coordinator staged the original input, installed guide and metadata before timing. One builder used local Node, Chrome, Playwright, axe and the installed guide helpers. No other assistance. Two command calls queued briefly and were followed through job_get and read_process. No rejected executions or manual interruptions. Generation usage and cost were unavailable.
