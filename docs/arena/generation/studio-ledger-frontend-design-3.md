# Studio Ledger · frontend-design 3

## Scope and design

I kept the invoice register in its original order and used one continuous pale-blue statement with a fine engraved illustration and perforations to carry all three outstanding balances. The working table stays on white with right-aligned money, a heavier remaining column, a text and shape status, and a late marker on the due date. An initial idea of three summary cards took space from actual invoices. A shared statement keeps all eight rows on the 1440 × 900 screen and gives the studio a printed stationery motif.

The main colors are ink #172442, engraved blue #2843C7, statement #DAE5FF, muted #56637E, late #B13C18 and settled #096448. Nimbus Sans or Helvetica Neue carries the mark and figures. Noto Sans carries the entries and controls. All type and art are local. On narrow screens each invoice becomes a single vertical entry with three money columns. Search, status, Undo and CSV stay within reach. The editor opens directly on the named record, with the invoice ID and amount available for payment. An open filter can drop a paid row. Focus then moves to Undo, and an empty result has a reset button.

## Files read and changed

Read the assigned run.json, candidate/TASK.md, candidate/index.html, candidate/invoices.json and .artifacts/heldout-inputs/frontend-design/SKILL.md. The guidance has no additional design references. The first directory lookup for TASK.md missed at the parent level. I then read it inside candidate. I checked local font names, the installed Playwright location and the Chromium version. I used no other product sources, runs, evaluation materials or skills.

Replaced candidate/index.html and added candidate/ledger.css and candidate/ledger.js. The original eight records remain embedded for offline use, including cents, due dates, IDs and currency. TASK.md and invoices.json are unchanged. I exercised the three resulting application files locally, read the exported CSV in the test process, and reviewed temporary screen captures from this candidate. Captures removed after review. The only other writes are this report and the adjacent run.json.

## Verification

Ran Node syntax checking and the installed Playwright with Chromium 159.0.8154.6 in headless mode with GPU disabled. Opened the static index directly, used isolated contexts, and closed pages and browsers in finally blocks. No server was needed. All final journeys passed at 1440 × 900, 390 × 640 and 320 × 480.

- Compared the stored data against all eight input records. The initial outstanding amounts were USD 3,850.00, EUR 3,401.00 and TWD 67,500.00. Filtering leaves those global totals intact.
- Used Tab, arrows, Enter and Escape for the main path. Checked case-insensitive Mina search, ID and 河岸 search, open, paid, partial, unpaid and overdue filters, empty state and reset. Verified focus on amount and client name, return to the row, and disabled payment on paid invoices.
- Rejected blank, zero, negative, excessive, too precise, exponential and nonnumeric payments without history changes. Checked USD 12.34 on INV-104, remaining USD 1,187.66 and total USD 3,837.66. Checked one cent in TWD and EUR, a one-cent TWD remainder, exact settlement, filtered disappearance and undo.
- Tested client edit, cancellation via Escape and button, blank client rejection, long names, filtered-out names and multi-step undo after reload. Loaded a preexisting invoices/history object with an earlier rename and a subsequent payment, then undid both in order. The search and status survive reload separately from that data.
- Captured a real CSV download while only one row matched. Checked the filename, nine lines including header and eight records, and quoted fields for the edited client, comma and double-quote examples.
- Reviewed the register screenshots at all three requested sizes, the short-phone validation and empty states, and saved-payment views on both phones. Tested 19 widths between 320 and 1440 px for horizontal overflow and collisions among names, dates, status, actions and figures. No collisions were reported.

## Findings and limits

An initial paid-state class also matched the numeric cell and stopped the first render. Scoping that lookup fixed it. Root scroll padding also moved the register when the sticky Undo button gained keyboard focus. Moving the offset to the invoice controls fixed both phone sizes. Pointer and keyboard tests at the last record then held the same scroll position across reload and undo. Final regression exited successfully on all three sizes.

The overdue cutoff uses the browser's local calendar day on render. Coverage is Chromium with emulated viewport sizes, without physical phone keyboards or other engines. Tokens, host generation seconds and cost are unavailable and remain null.

## Timing

First runner command at 2026-12-12T07:21:29Z. Report written at 2026-12-12T07:31:01.000Z. Observed working time 572 seconds, measured by subtracting the first runner UTC epoch second from the report command's UTC epoch second. The 600-second target includes implementation, checks and tool latency. Some image reads and a process read queued briefly. I followed their existing jobs and drained running commands from the returned cursors. No interrupted executions or retries of unknown operations.
