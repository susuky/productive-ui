# Studio Ledger

The first submission is in `candidate/`. Open `index.html` directly. The invoice register uses `ledger.css` and `ledger.js`. The original eight records, dated invoices, currency units, integer cents and CSV columns are unchanged. The existing `invoices` and `history` arrays remain in `studio-ledger-v1`. Search and status are remembered in the current tab.

## Inputs read

- `candidate/TASK.md`
- `candidate/index.html`
- `candidate/invoices.json`
- `.artifacts/heldout-inputs/frontend-design/SKILL.md`
- WebCodex task connector usage instructions

During implementation I also reviewed my generated code and local Chromium screenshots. I checked the available font families and Playwright launch path.

## Design

A single blue balance strip keeps the outstanding amounts for all invoices separate by currency. It uses custom interlaced linework and a folded ledger mark. An earlier idea of one dashboard card per currency consumed too much vertical space on a short phone. On desktop the amounts line up at the right edge of their columns. A phone displays the same invoice as three lines with the client and status first, then the monetary breakdown, then the due date and payment action. Invoice order is stable. If a filter removes the edited row, focus moves to a neighbour or the empty view. Overdue dates use the browser’s local calendar day.

## Tests run

- `node --check ledger.js` passed.
- Ran Playwright with the installed headless Chromium against the local page at 1440×900, 390×640 and 320×480. All three journeys passed after the final changes. Checked all seed values and totals, keyboard search, status selection, Tab and Shift+Tab navigation, Enter, Escape, restored focus and dialog fit.
- Rejected blank, zero, negative, excessive, sub-cent, scientific and malformed payments with no history changes. Saved USD 12.34, checked its precise remaining amount and totals, cancelled a client edit with Escape and the Cancel button, rejected an empty name, then saved a name containing quotes, a comma and Chinese characters.
- Reloaded with search and filter active. Downloaded the full CSV and matched all eight rows and header fields including quoting and decimal-cent values. Undid the client edit and payment across reloads. Loaded an existing saved state and restored its prior invoice snapshot via Undo.
- Checked paid, unpaid, partial, open and overdue filtering, clearing an empty result, cancelling a payment, applying the entire EUR balance, undoing it, paying TWD 0.01 and correcting a payment near the end of the register. Verified the last action remained visible below the pinned toolbar.
- Reviewed desktop and mobile screenshots. Fixed mobile client wrapping, moved feedback to the header to keep actions unobstructed, and adjusted the status column at intermediate widths. A separate touch-mode test exercised payment, undo, a long client name and a resize sweep from 320 through 1440 pixels. The final sweep reported no clipped cells or horizontal page overflow.

No known open issue from these tests. Physical phone keyboards and other browser engines were outside the observed coverage.

## Observed timing

The first fixture read printed 2026-12-12 05:38:39 UTC. Final functional and touch tests ran between 05:47:17 and 05:47:19 UTC. The runner reported 1.370 s for the three-viewport journey and 0.778 s for the touch and width sweep.

- input_tokens = null
- output_tokens = null
- total_tokens = null
