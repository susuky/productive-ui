# Crumb Saturday pickups

## Design

A single gingham counter cloth with original drawings of rye, cardamom buns and apricot tart carries counts for the entire day. The figures live above the search and status controls. The queue aligns time, name, ticket and lines, with contextual quantity buttons and one whole-order action. At phone widths the columns become labelled quantities and notes sit under each order. Quantity dialogs identify the time, customer, ticket and product. Browser storage keeps a separate receipt for the last pickup so undo preserves order corrections.

## Files

The entry point is candidate/index.html. The implementation uses candidate/app.js, candidate/style.css, candidate/rye.svg, candidate/bun.svg and candidate/tart.svg. Input files candidate/orders.json and candidate/TASK.md are unchanged. The direct disk launch uses an embedded copy of the sample. When served locally the app fetches orders.json. Open file loads the next shift's download.

## Builder checks

I ran node check.cjs and reviewed screenshots. The run log is in check.log. The page and pick PNGs cover 1440 × 900, 390 × 640 and 320 × 480. Chrome checks passed for viewport width, quantity focus and Escape, combined name/number and status filters, all-day totals, refused changes, repeated partial handoffs, quantity correction, full collection, reload and undo, and existing browser records. With zero orders showing, I downloaded and compared the complete batch, then resumed collection via file import in a fresh browser context. The browser and loopback server were closed. Design notes are in plan.md.

## Scope

I used desktop Chrome at the requested viewport sizes. Physical touchscreen keyboards and other browser engines were not exercised. Undo covers one pickup in the current browser. A replacement import clears undo.

## Timing

2026-12-12T12:07:34.144Z to 2026-12-12T12:17:16.299Z UTC, 582.156 seconds against a 600-second soft budget. Overrun was 0 seconds. Elapsed wall time from first run.json update before reading task and guide to this closing report, including design, implementation, runner waits and local browser checks. Coordinator staged original input files, installed the guide and prepared metadata before timing. Coordinator also relayed a shared runner capacity observation during the run. No outside design or code assistance. One command was rejected before execution due to the runner process limit (job 6ebc427a37044b368d96732addf68e52). Confirmed style.css was absent and wrote CSS in two smaller commands. Time includes the interruption. Host generation usage was unavailable.
