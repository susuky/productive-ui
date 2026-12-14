# Lending desk design

- A clerk at a 1440 × 900 keyboard desk checks tools in and out for waiting members. Phone use at 390 and 320 px needs the same controls under a thumb.
- Put New loan beside Undo and keep Return on its own physical item. In checkout, pick a member, select all the copies, then review and commit once.
- Keep the local loan register, dates, member IDs, item history, and Files dialog. The tool picker stays open for multiple selections, because copies can share a name and a single loan can span several tools.
- Keep the work on screen. A compact register shows the member, current items and due dates together. A focused basket makes it easy to catch a wrong ID.
- Use the supplied system UI typeface with bold names and tabular IDs, Northbank green on white, a pale green selected row, and a small inline toolbox mark. Reserve rust for overdue items and errors.
- No entrance animation. Immediate selected ticks and count changes, visible unavailable copies, empty results, inline correction, and saved-action feedback next to Undo support rapid repeat work.

## Outcome

The original single-copy checkout used the same loan and history structures now used for a basket. The sample, the path-based storage key, Files, individual returns, item-level CSV rows and JSON workspaces stay in place. A return records the working date only on the chosen item. Open includes partial and overdue loans. Due today stays open without becoming overdue. A tool is selectable again after its own return.

An exact name or ID can be confirmed with Enter. For multiple matches, arrows move across the visible choices. Space toggles a copy and Tab moves on to review. The loan remains editable through member changes and tool selection. Cancelling Add tools restores the prior basket. New loan has focus after a completed checkout. The only motion is a short button background transition with reduced motion support.

## Review and evidence

This was a self-review under the independent-work instruction. No separate reviewer participated. The browser used en-US, scale 1, desktop keyboard and phone touch events. The tests print actual CSS widths, heights, document widths and touch point counts. Text entry on phones used inserted text after a tap in Chromium. No physical OS keyboard was available.

- Before editing, baseline.cjs operated the supplied product. before.png and before-small.png show the starting views. The guide's screenshot helper failed to launch Chromium in the default environment and again with a long profile path. The original failure logs are lint-first.log and lint1.log. Using output/browser.sh for installed Chromium and its default temporary profile location produced lint1/report.json and the two register images. Both were inspected.
- desk.cjs covers a real keyboard checkout, an invalid due date, partial return, filters, downloads, clean-browser restore and Undo, then upgrades an actual workspace created by input/product at the same URL. review-desktop.png shows the basket and partial-desktop.png shows the returned copy and outstanding companions. The note field now expands for multiline entries. See desk-final.log.
- phones.cjs uses touchscreen taps at the visible targets and trusted touch swipes at both sizes. pick-390.png, review-320.png and returned-320.png retain the choosing, correcting and return views. long.cjs lends all 17 available copies on the smaller phone. See phones-final.log and long-final.log.
- imports-first.log and import-failed-1797244247531.png retain a genuine first failure. An import assigned T-016 to two borrowers and overwrote the previous records. Checking relationships before replacement now rejects that file, as shown in import-fixed.png and imports-final.log, while retaining valid custom fields and the working date.
- tabs-final.log covers two open tabs, stale availability, draft correction and lending a returned asset again. rows.py compares transfer.csv against every item in transfer.json. rows.log records all 14 rows across 9 loans.

Run the checks from the run directory using node output/desk.cjs, python3 output/rows.py, node output/phones.cjs, node output/long.cjs, node output/tabs.cjs and node output/imports.cjs. Each browser check serves a nested HTTP path on an ephemeral loopback port, blocks outside requests and closes the browser and server before exit.
