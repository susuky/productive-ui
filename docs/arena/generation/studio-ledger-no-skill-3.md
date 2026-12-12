# Studio Ledger · first submission

The revised register opens directly from `candidate/index.html`. It uses local `ledger.css`, `ledger.js`, native dialogs and inline SVG. The eight source records remain unchanged. Outstanding amounts stay separate by currency. Open invoices past the local calendar due date can be isolated from the overview or the status menu. The query supports client, ID and currency together. Search and status persist within the tab.

## Inputs

I read the assigned candidate TASK.md, initial index.html, invoices.json and this run's run.json. I checked available local fonts, the installed browser runtime and the candidate's own rendered previews. No additional skill guidance was applied.

## Self-checks

I ran installed Node Playwright and headless Chromium directly against the local page, with GPU disabled. All three journeys passed at 1440 × 900, 390 × 640 and 320 × 480. The two mobile contexts used touch input. A separate keyboard-only journey exercised search, Tab navigation, edit, save, reload, undo, payment and focus restoration at each size.

- Compared all eight initial records with invoices.json and checked outstanding USD 3,850.00, EUR 3,401.00 and TWD 67,500.00.
- Used each status, overdue shortcut, compound Chinese and currency search, duplicate-client search and no-results recovery.
- Rejected blank, zero, negative, excess precision, exponent, nonnumeric and over-limit amounts without changing records or history. Exercised Escape, preview, a USD 123.45 partial payment, one-cent TWD payment, exact EUR 1,000.50 settlement and paid-row lockout.
- Checked blank-name rejection, cancellation, an invoice-specific client edit with quotes, commas and Chinese, then reload and successive undo. Restored an existing legacy history entry. Compared the filtered CSV download with all fields in all eight current records, including escaped names.
- Confirmed the mobile scroll offset before and after reload matched at 719 px and 759 px respectively. Reviewed desktop and phone previews, including the error dialog and a long client name. Fixed a clipped status symbol and excess mobile summary space, then reran the journeys.

## Scope and timing

Chromium phone emulation covered touch and short viewports. Physical soft-keyboard behavior and other engines were untested. The existing browser-local data model is retained. No server was needed. Browsers were closed in finally blocks and temporary previews were removed.

Started 2026-12-12T07:23:00.610133+00:00 and prepared this report at 2026-12-12T07:32:32.589986+00:00. Observed working time was 571.980 seconds. Elapsed UTC wall time on the WebCodex ll1 runner from the first candidate command timestamp through report preparation, including implementation, tool waits and self-checks. One oversized command was rejected before execution. I checked the candidate state and split the writes. Queued operations were observed through completion. There were no user interruptions. Host generation time, tokens and cost were unavailable and remain null.
