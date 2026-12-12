# Studio Ledger

## Scope and submission

Read candidate/TASK.md, candidate/index.html and candidate/invoices.json, plus the assigned run.json for reporting. No added skill guidance. Opened the resulting local page in Chromium, accessed my own new CSS and JS, and inspected temporary screenshots and downloaded CSV data during testing.

The first submission contains the updated index.html, ledger.css and ledger.js. The original invoices.json remains unchanged. The register shows separate currency totals, links to overdue invoices and supports search, status filters, editing, payments, undo and full CSV export. The mobile layout uses a card per invoice. The active query, filter, sorting and scroll position persist across reload in the same tab.

## Checks performed

- Node syntax check and local Playwright Chromium sessions with the static entry file at 1440×900, 390×640 and 320×480. Browsers closed after testing. No server.
- Checked initial state against all eight fixture records, disabled payment for a paid invoice, search and status filters, no-result reset and desktop due-date sorting in both directions.
- Opened payment by keyboard and verified focus, Enter, Escape, invalid empty, zero, negative, excess, extra decimals and nonnumeric entries. Saved a USD 18.47 partial payment, a EUR 0.01 payment and full remaining TWD balance.
- Checked client cancellation, whitespace rejection, a quoted multilingual client name, saved state and undo after reload. Verified a separately seeded existing state with two prior snapshots could be undone in sequence.
- Verified the filtered CSV had a header and eight rows, with exact updated cents, commas, escaped quotes and Chinese text. Verified invoice visibility after settlement and undo, and unchanged scroll position at the bottom after reload on both phones.
- Inspected desktop and phone screenshots, short-phone payment dialog and compact confirmation. Checked horizontal overflow at widths 320, 390, 768, 986, 1024, 1210 and 1440. Final checks passed, with no page errors in the three main runs.

## Remaining scope

Desktop column sorting is available in the table layout. Phone cards use search and filtering. Phone checks used Chromium viewport emulation. Physical soft keyboards and other browser engines were untested.

## Timing

578.8 seconds observed. Elapsed runner wall-clock seconds from date -u +%s.%N at the start of the first fixture command to Python time.time() when writing the builder report. Includes connector latency and self-checks. No external interruptions. An oversized command was rejected before writing, so file writes were split. One test expectation initially included a paid invoice while the open filter was active. I corrected the expectation and reran the full flow. Host generation timing, tokens and cost are unavailable and remain null.
