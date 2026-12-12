# Studio Ledger · first submission

The working entry is `candidate/index.html`. Local `ledger.css` and `ledger.js` supply the layout and behaviour. The eight seed records remain embedded so opening the file directly works. Outstanding and overdue balances are separate for USD, EUR and TWD. Open invoices are ordered by due date, followed by settled invoices. Dates use the browser's local calendar.

## Inputs read

- The assigned `candidate/TASK.md`, starting `candidate/index.html`, `candidate/invoices.json`, and this run's `run.json`.
- During verification the browser read the resulting HTML, CSS and JavaScript. I inspected temporary screenshots of the register, payment dialog, validation errors, saves, long names and positioning. All implementation and testing used the assigned run's files and the existing Node, Playwright and Chromium installation.

## Checks executed

- `node --check ledger.js` passed.
- Headless Playwright Chromium ran the register directly from disk and from a temporary localhost HTTP server at 1440×900, 390×640 and 320×480. The HTTP run enabled mobile and touch emulation on both phone sizes. Final runs passed at all three sizes.
- Checked initial records against the supplied JSON, per-currency totals, paid-row availability, mixed-case and Chinese searches, every status filter, overdue shortcut, empty results and reset.
- Used Tab, arrows, Enter, Escape, clicks and touch. Checked the payment dialog fits, rejects empty, zero, negative, too large, extra-precision and non-numeric entries, previews the balance, saves USD 245.19, records a TWD cent, settles a EUR invoice and cancels a draft.
- Tested cancel and Escape in the client editor, blank names, punctuation, long names and saving. Checked storage and undo across multiple reloads, prior-format history, persisted search and filters, and undo after the last open result disappears.
- Downloaded the CSV during a combined filter and search, then compared all eight rows and the header with the expected escaped values including exact cents.
- Checked forward and backward keyboard traversal for hidden row controls at the required sizes and 1024×600. Early checks exposed scrolling to the settled row and a sticky Undo scroll offset. After fixes, settlement and undo preserved the original list position both at the top and with the mobile list scrolled.

## Remaining issues and timing

No known issue remains in the exercised flows. Phone checks used Chromium emulation. An oversized combined shell request was rejected and retried as a smaller edit. No development work was paused.

The first runner timestamp was 2026-12-12T05:46:47+00:00. The final direct-file test ended at 2026-12-12T05:55:45Z and this report was written at 2026-12-12T05:56:13+00:00. The observed interval from the first runner command to this report is 566 seconds. Model token counts and cost were unavailable and remain null.
