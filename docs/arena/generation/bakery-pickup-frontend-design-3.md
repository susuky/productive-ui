# Crumb Saturday pickups

A single pink gingham counter carries full-day quantities and three hand-drawn product illustrations. It replaced the initial sidebar idea so the day counts can stay together above the same searchable list on phones. The Bookman wordmark, Ubuntu Sans text and cherry action buttons distinguish branding, quantities and actions. Time, customer and order number stay together. The mobile version moves counts into each item and uses a compact status selector.

## Files

candidate/index.html, app.js and counter.css implement the local counter. RYE.svg, BUN.svg and TART.svg are original drawings. TASK.md and orders.json remain as supplied. Serve candidate locally to pick up the initial list automatically. When opening the HTML directly on disk, choose orders.json with the folder button. Undo stays in separate browser storage. Opening another list replaces that history after confirmation.

## Checks and limits

preview.cjs and check.cjs used temporary loopback HTTP and headless Chrome. Both shut down. See preview.log and checks.log. No page overflow at the three target sizes or 768 and 990 widths. Exercised same-name filtering, quantities, correction limits, repeated and whole pickups, undo after reload, preserved edits, prior storage, full filtered export, fresh context import, invalid file, refused storage write, touch and keyboard dialog focus. Reviewed screenshots and shortened the narrow placeholder. A final CSS spacing adjustment for the narrow Done label followed those checks. Tests covered Chrome over HTTP. Direct disk startup and physical touch hardware were not exercised.

## Timing

2026-12-12T12:28:31.183Z to 2026-12-12T12:38:19.436Z UTC. 588.253 s elapsed, 0 s over the soft budget. Coordinator staged original input, installed guide and metadata before timing. No further assistance. One large revision command rejected with INVALID_ARGUMENT. Verified no changes, then applied a smaller edit. Time included. Host generation usage unavailable.
