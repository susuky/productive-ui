# Studio Ledger · first submission

Open `candidate/index.html` directly. The working files are `index.html`, `ledger.css` and `ledger.js`. The eight original records remain unchanged in `invoices.json` and are embedded for offline launch. No external dependencies were added.

## Inputs read

- Assigned `candidate/TASK.md`, `candidate/index.html`, `candidate/invoices.json` and the adjacent `run.json`.
- Selected `.artifacts/heldout-inputs/candidate/skills/productive-ui/SKILL.md` and the routed `scripts/audit-interface.mjs` and `scripts/text-enlargement.mjs` helpers. I inspected the start of each script and ran the exported functions.
- The host WebCodex task skill for the shared connection, installed Playwright and axe modules, local font inventory and this run's own screenshots and reports.

## Design and observed change

I exercised the original search, payment, reload and Undo. At 320 × 480, the register needed 696 pixels in a 280-pixel scroll area. Its first payment control started at x 628 and y 599. The new control starts at x 212 and y 252, with the amount, paid sum, remaining balance, client and date in view.

I compared a horizontal outstanding strip over the ledger against a side summary with a compact phone layout that moved totals to the end. I kept the horizontal strip for the shared alignment of all three currencies and the consistent reading order. The original, comparison captures and development checks are outside the product in `evidence/` and the sibling scripts.

## Executed checks

From `candidate/`, using the installed headless Chromium and Node.

- `node --check ledger.js` passed.
- `node ../compare.cjs` captured both populated layouts and the editor at 1440 × 900, 390 × 640 and 320 × 480. I corrected the currency label wrapping onto two lines.
- `node ../journey.cjs` passed at all three sizes. It covered search with status filtering, keyboard entry, rejection of zero, negatives, excess, fractional cents, empty input and exponent notation, partial payment and focus return, cancel and unchanged client saves, rename and two separate reload and Undo steps, empty results, paid and overdue filters, TWD settlement, one-cent EUR payment, Escape, failed writes and retry. A separate Python csv.DictReader check compared all eight rows and every field in each filtered download against the expected modified records.
- `node ../legacy.cjs` loaded real original-version changes from the same local origin, switched to the new files, restored both prior snapshots, tested two simultaneous payment drafts, searched in Chinese and recorded a partial TWD payment. Width checks passed at 320, 390, 768, 960, 1024 and 1440.
- `node ../audit.cjs` ran axe in the register and payment dialog at each target size. After fixing the actions header and export name, all six runs returned zero violations. All 18 rendered checks returned zero findings, including 200% text with and without the root enlarged. Screenshot inspection found overlap missed by the automated check. The corrected layout stacks narrow rows and separates the due date from payment state.

## Remaining limits and timing

At 200% text on the shortest phones, the editor scrolls vertically. Testing used Chromium viewport emulation. No other outstanding issue observed in the exercised journeys. Two initial commands using unsupported wait durations were rejected before execution and were rerun with default durations.

The first project command was queued at 2026-12-12 05:36:29.037 UTC. The final check printed 05:45:41 UTC. These observations span approximately 552 seconds, including command waits, excluding the report. Model input, output and total tokens and cost are all null.

