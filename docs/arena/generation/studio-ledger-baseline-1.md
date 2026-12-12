# Studio Ledger · first submission

The static product is in `candidate/index.html`, `candidate/style.css` and `candidate/ledger.js`. Open the HTML directly. The original invoice data and the v1 history structure are preserved. The register keeps the search, filter and page position in this tab. Each payment shows the client's name, invoice ID, paid amount, current balance and prospective balance together.

## Inputs actually read

- Supplied `candidate/TASK.md`, `candidate/index.html`, `candidate/invoices.json`.
- Selected `.artifacts/heldout-inputs/baseline/skills/productive-ui/SKILL.md` and `references/refinement.md`.
- Within that same guidance, selected sections/headings from `references/frontend-engineering.md`, `measure.md`, `accessibility.md`, `art-direction.md`. A heading search of `interaction.md` returned no matching excerpt. Inspected the start and used the exported functions of `scripts/text-enlargement.mjs`.
- WebCodex ll1 task workflow instructions for operating the supplied task. Local Playwright, Chromium and axe-core were used for tests.

## Design decision and observed changes

Retained the single-action access to each invoice and the separate currency totals. Compared a top summary with compact payment rows against a side summary with full-width mobile payment actions. The side summary squeezed the TWD total on desktop. At 320 px, its mobile record occupied 179 px against 136 px in the compact treatment. The selected design keeps two complete records visible on the short phone. See `reviewA.png`, `reviewB.png` and `submission.png` in this directory.

The supplied 320×480 register put the first payment button at x=627.5, y=598.9. The submitted version places it at x=204.2, y=276.1. The first attempt also moved the last invoice offscreen on Undo. Applying the scroll margin to the records and their controls fixed this. For INV-111 on the short phone, scrollY stayed at 938 and the row top stayed at 285 px through payment, reload and Undo. At 390×640 the corresponding values were 815 and 441 px.

## Tests actually run

- Before changing the supplied page, operated search, Open, USD 19.82 payment, reload and Undo in Chromium at 1440×900, 390×640 and 320×480. Observed the original search and filter reset on reload.
- `node --check ledger.js` passed. No build step.
- From `candidate`, `node ../journey.cjs` passed at all three required sizes. Exercised keyboard navigation and focus, partial and full payments, invalid/empty/zero/negative/over-limit/extra precision input, preview, client save, Escape, cancel, unchanged save, filters, empty view recovery, reload and repeated Undo. Checked the stored arrays against all eight records, including prior history loaded into v1. Simulated a rejected write and retried. Downloaded a CSV with one invoice in view and compared the header and every field of all eight rows via Python's CSV reader, including quoted and multilingual client text.
- Ran axe-core in the register, payment, invalid payment and saved states. Corrected the mismatched export name. The final runs reported no violations in those states.
- `node ../context.cjs` checked the last invoice through save, reload and Undo, plus overpayment and a long client name. `node ../touch.cjs` passed touch emulation on the two phones, including inner button edges, the pencil and Undo icons, resizing the active payment, save and reversal.
- `node ../viewport.cjs` exercised 20 widths from 320 to 1440 and payment completion at 200% text with both enlarged and fixed root sizing on the three required viewports. Resolved a narrow currency input by giving the unit and number separate grid columns. Final runs showed no excess document width or flagged control overflow.

No known blocker remains in the requested journey. Testing used headless Chromium with emulated phone sizes. Physical mobile keyboards and a screen reader were not exercised.

## Timing

Runner UTC observations on 2026-12-12 spanned 05:36:23 for the first fixture inspection through 05:45:24 for the final screenshot and syntax check. This is an observed interval of 541 seconds before report writing.

```json
{"input_tokens":null,"output_tokens":null,"total_tokens":null}
```
