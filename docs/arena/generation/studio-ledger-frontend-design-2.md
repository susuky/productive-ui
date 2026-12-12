# Studio Ledger implementation

## Inputs and changes

I read the assigned candidate's TASK.md, original index.html and invoices.json, the adjacent run.json, and .artifacts/heldout-inputs/frontend-design/SKILL.md. I also used the WebCodex task connector's operating instructions. Development reads included my own index.html, ledger.js, ledger.css and temporary browser screenshots. I used the existing Playwright installation and its browser. No other submissions or evaluator materials were consulted.

The deliverable consists of index.html, ledger.css and ledger.js alongside the unchanged invoice fixture. The original eight records are embedded in the script so the page works as a local static application. Browser storage retains the studio-ledger-v1 invoices and history arrays. Search, filter and scroll position persist for the tab. The due-date ordering puts open invoices first. The outstanding strip shows each currency across the whole register while filters affect the list. I used one engraved strip to keep three balances visible on short phones. Rows reflow into compact invoice records with the same edit and payment controls.

## Self-checks

I ran node --check on ledger.js and tested the page through a temporary loopback HTTP server using headless Chromium and Playwright. The server served only this candidate's three application files. The browser and server were closed in the test harness. All final checks below passed at 1440×900, 390×640 and 320×480.

- Compared initial stored records with invoices.json. Checked each outstanding currency balance, the fully paid invoice, the six status choices and case-insensitive search.
- Used the slash shortcut and keyboard activation to open and submit a payment. Checked rejection of blank, zero, negative, three-decimal, exponential and over-balance amounts without state changes. Recorded USD 89.01, USD 0.01 and TWD 2500.01, and settled the remaining EUR 1000.50 via Pay in full.
- Checked client cancellation, a whitespace-only name, a saved name with quotes, comma and Chinese characters, and a long name. Verified filtered CSV header plus eight records and checked escaping and changed cents in the download. Verified two undo operations with intervening reloads and a separately pre-seeded v1 history.
- Checked empty results, reset, an edit that removes the only match, undo, dialog Escape, cancel focus and preservation of scroll position before and after payment and reload. At INV-109 the observed vertical offsets held at 0, 1096 and 1160 pixels respectively.
- Reviewed screenshots at all three sizes plus the narrow payment dialog and filtered TWD record. Fixed narrow grid widths, the search hint and the open filter label. Swept 22 widths from 320 to 1440 for horizontal text overflow in key controls, totals and invoice cells. Adjusted the balance type scale for 391 and 414 pixels and reran the checks.

## Remaining issues

No failing cases observed in those checks. Tests used Chromium viewport resizing. Physical phone software keyboards, screen reader output and other browser engines were not exercised. Amount input uses a decimal point and accepts at most two fractional digits.

## Timing

Elapsed whole seconds on the WebCodex runner, from date -u in the first fixture command to writing builder-report.md, including tool waits and self-checks. First command 2026-12-12 06:29:59 UTC. Report 2026-12-12 06:39:25 UTC. Observed elapsed time 566 seconds. No work pauses. One combined write returned INVALID_ARGUMENT before any files changed. I checked the starting files and split the writes. Queued commands were drained. Host generation time, token counts and cost were unavailable.
