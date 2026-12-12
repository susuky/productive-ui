# Studio Ledger · builder report

Completed a native static invoice register in candidate/index.html, ledger.css and ledger.js. The eight fixture records in invoices.json are unchanged. The existing studio-ledger-v1 value and its historical invoice snapshots load directly. Redo adds an optional array. Search, filter, order and reading position survive refresh in session storage.

## Inputs read

- Assigned candidate TASK.md, index.html and invoices.json, plus this submission’s run.json.
- Assigned productive-ui baseline SKILL.md, references/refinement.md and relevant sections of references/measure.md, accessibility.md, frontend-engineering.md and interaction.md. I used the WebCodex task connector instructions for execution.
- I inspected my own code, generated local screenshots and the working interface. I ran the installed Playwright, Chromium and axe-core locally.

## Decisions and observed change

For recording a receipt partway through an invoice, the amount and decision now appear together with the projected remainder. The original dialog and full export were useful. I kept native dialogs, native fields and the existing CSV schema. I compared two local desktop and phone compositions with the same filtered-work affordances and receipt entry. A pale layout with a right-hand panel covered the balance column, and its narrow summary squeezed the totals together. I chose a pine header with a centered payment sheet, distinct due and payment states, and separate currency totals. Dates use the browser's local day. Counts and outstanding amounts cover all invoices.

On the original 320 × 480 frame the first invoice began at 588 CSS px, in a 696 px wide scroller. In the revised version it begins at 228 px with the first payment button in view. All eight invoices fit the 1440 × 900 frame. On a 390 × 640 phone the first row moved from 570 px to 231 px.

## Executed checks

- Ran the original Mina Studio payment, reload and undo in all three sizes before replacing the interface.
- Used file URLs and isolated headless Chromium pages at 1440 × 900, 390 × 640 and 320 × 480. Exercised search, Open, payment rejection (zero, negative, extra decimal, overpayment and exponent), preview, USD 230.02 on INV-104, cancel and unchanged client saves, Unicode/quoted name, reload, undo twice, redo, full payment, cleared empty results and a EUR one-cent payment on INV-111. Compared saved invoice arrays to the fixture, read downloaded CSV, checked eight rows and header, quoting and exact cents while filtering.
- Verified the original storage shape with pre-existing custom records and history, sorting by due date, overdue, partial, unpaid and paid results, and the exact EUR 1,000.50 limit. Exercised keyboard Tab, Shift+Tab, arrows, Space, Enter, Escape, Ctrl+Z, cross-width draft retention, a simulated failed local write with retry and consecutive same-record changes across tabs. The latter exposed the updated amount and kept the draft.
- Measured widths 320, 360, 361, 390, 620, 621, 960, 961, 1120, 1121 and 1440. Tested root and descendant-only text doubling in the active payment view at the three target sizes and submitted at enlarged size. Inspected rendered frames and fixed two empty mobile table headers identified by axe. Repeated axe checks returned zero violations in list, payment, invalid payment, client and saved states at each target size.
- All browser instances were closed. No build step or long-running server.

## Scope and timing

No known blocking issues in the tested workflow. At 200% text on a short phone, the payment sheet scrolls to its controls. Physical phone keyboards, screen-reader speech and strictly simultaneous writes were not tested. The check for another tab covers a prior completed save.

Observed time uses the remote runner's first command epoch (1797056738) and its report-writing epoch, including connector waits, drafting, and tests. There was a process-cap rejection, a queued read, an initial large write that did not run, and a browser-context setup error in the two-tab test. I retried with shorter commands and a shared browser test context. No pause was subtracted. Host generation duration, token counts and cost are unavailable.

Observed elapsed time was 578 seconds through runner epoch 1797057316. The final workflow replay preserved scroll positions at 0, 977, and 1149 CSS pixels respectively across saving and reloading at desktop, 390 px and 320 px.
