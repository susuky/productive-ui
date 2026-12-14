# Receipt matching

Build a local tool that lets me match bank receipts to invoices, correct mistakes, and hand the matching work to a colleague.

Use the complete supplied `ledger.json`. Amounts are integer USD cents. One receipt may fund several invoices, and an invoice may receive several receipts. Let me see the amount still available on a receipt and still owed on an invoice, then allocate an explicit amount. Distinguish the two invoices for Ari Lee by their IDs and projects. Never allocate more than either available balance; reject zero, negative or incomplete allocations as a whole.

Help me find receipts and invoices, see partially and fully allocated work, and keep working while filtering. I need to undo my last matching action after reopening the page. Save locally; download the complete editable workspace as JSON with original fields and matching history. On another browser, open that file, undo the last matching action, then continue matching. Export the current allocations as CSV with receipt ID, invoice ID and amount in cents. Filters do not limit either export.

Keep the tool usable with a keyboard and by touch at 390 px and 320 px. Choose the layout and visual design. Work entirely locally, with no accounts, external services or network dependencies.
