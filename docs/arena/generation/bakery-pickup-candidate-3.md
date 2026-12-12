# Crumb split pickups

## Design

A dated, illustrated stock strip keeps the remaining rye, buns and tarts in the same order throughout search and status changes. The queue pairs both Alex Chen entries with their own time and ID. A ticket puts ordered and collected amounts next to the edit control, with the remaining count beside each pickup field. At phone widths, the ticket replaces the queue, and Orders restores the previous search and scroll position. The desktop view keeps queue and ticket together.

I operated the original full-order pickup on CR-103 and reloaded. Two short-phone sketches tested a ticket with numeric progress and a compact comparison of the two Alex records. I used the comparison in the queue and the progress in the ticket. The first browser pass exposed label mismatch and row alignment issues. The corrected rows align their pickup inputs, show an Edit label and fit Cardamom bun at 320px. Undo shows the affected ID.

## Observed checks

- Chrome via Playwright, loopback HTTP. Tested 1440 × 900, 390 × 640 and 320 × 480. Captured populated, filtered, partial pickup and editing states. Exercised the bundled interface audit, axe and both 200% text settings. Final run had zero axe violations on all four states at each viewport and no reported interface findings, including enlarged filtered, partial and edit frames.
- Checked exact saved JSON after repeated partial pickups, full collection, undo after reload, edit after pickup, no-op saves, fractional, negative, blank, excess and below-collected refusals. Verified unmodified legacy data loaded without undo metadata, duplicate-name switching, status + search, day totals, edge taps, label activation, keyboard focus and bottom item edit.
- Downloaded with one visible match. Compared every order and all metadata against expected JSON. Used the native file chooser in a fresh context, reopened the imported batch, recorded another pickup and rejected invalid JSON.
- Simulated a failing batch write for single collection, whole collection, edit and undo. Checked both saved values remained intact, restored storage and retried undo. Corrected the first test sequence to create a new pickup before testing another undo.
- Closed all Playwright browsers and loopback servers.

## Scope and files

Serve candidate/ over local HTTP and open index.html. The supplied orders.json is fetched on a fresh start. Open JSON accepts a downloaded batch. Changes and one pickup's undo live in this browser. The original file and task remain unchanged. The delivery edits candidate/index.html and candidate/app.js and adds candidate/styles.css. Sketches, screenshots, first-issue.txt, transfer.json, builder.md and run.json are outside the product. Checks used Chrome touch emulation and keyboard. No second reviewer or physical touch device was used.

## Timing

Remote UTC 2026-12-12T12:39:13.791Z to 2026-12-12T12:48:54.236Z. Observed 580.445 seconds. Soft limit 600 seconds. Overrun 0 seconds. Coordinator staged original input, installed guide and metadata before timing. Single builder. One combined write rejected as INVALID_ARGUMENT. Verified non-execution and applied a smaller label edit, then replayed browser checks. Includes tool latency. Generation usage was unavailable.
