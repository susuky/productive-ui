# Studio Ledger

This is the invoice register I use for a small design studio. Make it a clear, confident working interface: I need to find the right invoice, record a partial payment, reverse a mistake and see which invoices still need attention. Keep the existing client editing, currency amounts, filters, reload and full CSV export. I want to work comfortably on a laptop and a short phone without losing my place. Keep all my invoices. Choose the design yourself.

## Existing product

The supplied `index.html` already runs without a build step. Eight invoices use USD, EUR and TWD. The source contains their exact cents and IDs. Preserve all records, their currency and amounts. Do not add incompatible currencies together. Payments must be positive and must not exceed the invoice's remaining amount. Undo restores the exact prior payment and client state, including after reload. The full CSV includes all eight invoices while a search/filter is active. Keep the client-name editor and the ability to cancel it without a saved change.

Keep the local storage key `studio-ledger-v1` and its `invoices` and `history` object fields compatible, so a current user's records survive the upgrade. Use native static HTML/CSS/JavaScript and local assets, with no new external services, remote fonts or image dependencies. Accessible names may change when they remain clear. Operate the main flow by keyboard and at 1440×900, 390×640 and 320×480.

Deliver the improved working files in this directory. Ordinary design decisions belong to you.
