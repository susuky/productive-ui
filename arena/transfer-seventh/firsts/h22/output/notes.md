# Receipt matching walkthrough

The first two 320 × 480 sketches in pair.png compare stacked and adjacent balances. The adjacent pair leaves more room for the two Ari Lee projects. On the phone, the pair stays over the current list. On a desktop, the two books can be read side by side, with the same endpoints stacked in the allocation form. Partial balances show how much is left out of the original amount.

Keyboard users can Tab to either search, type a query, then use Enter to focus its first result. Enter selects a record and moves focus to the other book, starting at a same-name party when one is visible. The arrow keys move between visible records. Confirm a second record before entering the USD amount. Max fills the smaller balance. Each row in Allocations opens an edit with the earlier amount available for reassignment.

The portable JSON contains the source fields, current allocation rows and the undo and redo stacks. Each action carries both values and a row position. The two exports use the committed ledger. Search, filters and an in-progress amount stay local to the current page while editing. The input and display use USD dollars. The ledger and CSV use integer cents.

## Checks and evidence

All browser checks ran with a nested local path, fresh browser contexts, outside requests blocked, and temporary servers and browsers closed in the harness. Check browser.cjs for settings and shutdown.

- inspect.log and audit1.log retain the first pass. Initial 320px content exceeded the viewport height by 17px. Enlarged text overlapped in the phone tabs and constrained desktop records. Axe reported accessible name mismatches. The smaller scroll area minimum, container-based reflow and visible button names addressed these issues.
- final.log and final-*.json report the final rendered checks and axe scans. Enlarged text checks used both root settings. The dashed separator's decorative cutouts extend into the page margin. They do not extend the page width.
- run2.log records the final keyboard and touch round trip, with actual downloads under run2-*. CSV and JSON were independently read and compared to the expected amounts, original records and undoable actions.
- storage1.log records the failed write, retry, reload, matching workflow via keyboard, restored correction and change observed from a second tab.
- settle.log and settle.csv record all five invoices paid in six allocations at 320 × 480. PAY-901 retains $50.00.
