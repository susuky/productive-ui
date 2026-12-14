# Fairshare independent exploration

## Result

The complete independently chosen diner/discount/save/reopen/transfer journey passed. No reproducible product defect was confirmed in this journey.

Entry: docs/work/catalog.json -> /work/ -> Fairshare -> /apps/fairshare/.
Environment: local current source served at 127.0.0.1:8893; Node Playwright 1.65.2, headless Chromium; isolated persistent browser profiles.
Observed viewports: 1440x900, 390x640, 320x568.

## Input and exact result

Receipt: Three friends Sunday lunch. Diners: Mina, Jo, Kai. Currency: USD. Printed total: 28.73.

| Line | Price | Shares Mina / Jo / Kai | Mina | Jo | Kai |
| --- | ---: | --- | ---: | ---: | ---: |
| Rice | 10.01 | 1 / 1 / 1 | 3.34 | 3.34 | 3.33 |
| Dumplings | 13.37 | 2 / 1 / 0 | 8.91 | 4.46 | 0.00 |
| Tea | 6.52 | 0 / 0 / 1 | 0.00 | 0.00 | 6.52 |
| Service | 2.96 | 1 / 1 / 1 | 0.99 | 0.98 | 0.99 |
| Subtotal | 32.86 | | 13.24 | 8.78 | 10.84 |
| Discount | -4.13 | proportional | -1.67 | -1.10 | -1.36 |
| Total | 28.73 | | 11.57 | 7.68 | 9.48 |

CSV was downloaded through the visible control. Every row was independently summed in integer cents against its amount column; final result was compared with the user-entered printed 2873 cents.

## Actual operations

1. Opened Fairshare through the Work catalog and created a receipt; added three diners and four items using UI fields.
2. Applied a fixed 4.13 discount; opened Mina's breakdown. UI and CSV reconciled at 28.73.
3. Downloaded JSON through Files. Its bill matched the locally saved bill.
4. Edited Service from 2.96 to 2.97. UI showed 28.74, a 0.01 overage, and disabled CSV.
5. Closed the actual browser context, reopened the same isolated persistent profile, and confirmed saved bill, Undo history, and selected diner detail were identical.
6. Used Undo after reopening. Original 28.73 bill returned and CSV became available.
7. Imported the exported JSON through Open JSON into a new mobile profile. Bill, history, and selected detail matched the exported work.
8. Observed 390x640 and 320x568; document scrollWidth equaled viewport width. Screenshots were visually inspected.
9. On 320px mobile, changed to 12.50% discount. 32.86 minus rounded 4.11 produced 28.75. Undo returned the 4.13 fixed discount and 28.73 total.
10. Downloaded mobile CSV; contents exactly equaled the desktop export.
11. Invoked the transferred older Undo history to remove the fixed discount; total returned to 32.86. Reload preserved this bill/history/detail state.

Browser pageerror events: none.

## Evidence

- journey.json: original body text, local saved state, viewport and layout for each state.
- journey-result.json: completed checks and exact CSV rows.
- 03-split.csv and 10-mobile-split.csv: actual downloads.
- 03-receipt.json: actual transfer artifact including history and selected diner detail.
- 03-complete-desktop.png, 05-reopened-desktop.png, 06-undo-after-reopen.png.
- 07-transfer-mobile-390.png, 08-transfer-mobile-320.png, 09-percentage-mobile-320.png, 10-mobile-undo.png, 11-transferred-history-undo.png, 12-mobile-reload.png.
- journey.mjs: original independent automation. journey-continuation.mjs: continuation from the first selector interruption.
- harness-selector-first-failure.json/png: preserved initial automation interruption. Playwright getByLabel('Discount') matched both the dialog and the textbox; targeting the textbox resolved the selector and continued the existing bill.

The product source was not changed. The remote transport intermittently timed out; all resumed work used the same task and original process. Browser profiles and the private HTTP server are cleanup-owned by this exploration.

## Cleanup

Browser contexts closed; both isolated browser profiles removed. Private HTTP server stopped through cancel_process with exit_code -15. Server PID: 3493756.
