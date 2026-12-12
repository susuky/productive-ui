# Studio Ledger

Open candidate/index.html with style.css and ledger.js alongside. The bundled records, local storage key, history snapshots and CSV format are retained. Redo stores an optional extra snapshot stack. Session state keeps this tab's query and filter. Totals cover all records and remain separated by currency. Overdue uses the local calendar day and a nonzero balance.

## Inputs

- This run's run.json, candidate/TASK.md, initial candidate/index.html and candidate/invoices.json.
- Assigned .artifacts/heldout-inputs/candidate/skills/productive-ui/SKILL.md, references/art-direction.md and references/interaction.md. Inspected excerpts of scripts/audit-interface.mjs and scripts/text-enlargement.mjs and used both in Chromium.
- Installed font and package availability, the original running page and this build's own code, generated frames and test output. No external product references, other builders or evaluation materials.

## Design and evidence

I compared a ruled register with aligned balances and segmented paid fractions against a temporary selected invoice with a queue beside it. Rendered both with the same data at 1440×900 and 320×480. The register exposes all eight amounts and actions at once on the laptop and the next client on a short phone. A dialog keeps the active client, currency, remaining balance and preview together. The first payment button on the 320px phone moved from x 628, y 599 to x 187, y 314. The original register scrolled 696px of content inside 280px. There is no horizontal page scroll in the new layout.

## Verification

Installed Playwright and headless Chromium, isolated contexts, local files fulfilled in memory, GPU disabled. Closed browsers in finally. No server. Checks passed at 1440×900, 390×640 and 320×480.

- Operated the original payment, reload and Undo. Repeated keyboard search for MiNA, Open filter, Tab to INV-104 and Enter. Rejected zero, negative, blank, exponent, excess precision and overpayment without history mutation. Recorded USD 120.43, checked USD 1,079.57 remaining, restored payment focus and reloaded.
- Canceled and saved unchanged client edits, saved quoted bilingual punctuation, independently parsed the downloaded CSV under an active filter with Python csv.reader and compared all columns and eight records against expected cents. Replayed Undo across reloads, Redo, Use balance, paid-row removal, empty reset, all filters and a new branch.
- Checked the last invoice before payment, after and on reload. Its top stayed at 283px on the short phone. Verified one-cent entry, TWD and EUR totals, unchanged neighbors, long names, visible Save after excess amount and Ctrl+Z.
- Exercised an old invoices/history snapshot, Escape, simulated failed writes with retained input and retry, and a second tab changing the same TWD invoice while a draft was open.
- Rendered audit and axe returned zero findings or violations on initial and payment frames. Both 200% text modes first exposed 5px of page overflow at 320px. Added text-relative layouts and replayed all sizes with root enlarged and fixed. Zero rendered findings. Inspected screenshots of the correction.

The first keyboard test opened the native select with Enter after changing it by arrow, consuming a Tab. Corrected the driver to use Escape to settle selection before tabbing and repeated the full journey. Mobile tests used emulated touch and keyboard events. Physical software keyboard and IME candidate selection were not exercised.

## Timing

582.759s from 2026-12-12T07:16:29.809618+00:00 to 2026-12-12T07:26:12.569010+00:00. The first remote command sampled the runner clock before reading files. The report command sampled the same clock at report write. This wall span includes editing, connector waits and self-checks. Queued work was observed to completion. No interruptions. Host generation time, tokens and cost remain unavailable.
