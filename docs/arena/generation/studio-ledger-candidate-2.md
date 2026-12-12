# Studio Ledger

Open candidate/index.html in a browser. Native HTML, ledger.css and ledger.js work without a build or remote resources. The seed copies the supplied invoices verbatim. The original storage key, invoice fields, array snapshots and exported cents columns are preserved.

## Inputs

Read candidate/TASK.md, original candidate/index.html, candidate/invoices.json, run.json and the assigned .artifacts/heldout-inputs/candidate/skills/productive-ui/SKILL.md. Used that skill's scripts/audit-interface.mjs and scripts/text-enlargement.mjs for the routed browser checks. No specialist reference pages were needed. Inspected my own working output and temporary captures. Used the existing Playwright, headless Chromium and @axe-core/playwright installations, and inspected system font availability.

## Work and evidence

The baseline 320×480 Mina search had a 578px-wide table in a 280px viewport. The first row started 588px down. Exercised payment, reload and undo in the baseline. Compared a horizontal dark currency register with a light balance sidebar and two phone arrangements using the same data. Kept the dark register and the phone layout prioritizing client and balance. The first 320px row now starts near y=235 and fits inside the viewport. At 1440×900 the eighth row ends around y=873. Fixed a paid-row icon selector, TWD wrapping, zoomed text overlap and scroll restoration after a save.

Replayed 1440×900, 390×640 and 320×480 in isolated Chromium contexts on an intercepted local origin. Used keyboard Tab, Shift+Tab, Enter and Escape. Checked exact original snapshots, three outstanding amounts, six status options, duplicate client search, CJK search, blank/negative/zero/over-limit/sub-cent payments, a 100.01 partial payment, a 0.01 TWD payment, full EUR settlement, focus restoration, client cancel, unchanged and whitespace names, edited names with quotes and commas, reload, stacked undo, empty-state reset and failed storage write with retry. Compared every row of the downloaded filtered CSV with the expected full eight-record result. Loaded a populated legacy history separately and verified undo. Ran node --check on ledger.js.

Final rerun passed across all three sizes. Reload retained the measured y-position at 1081px on the 320px phone, 989px on the 390px phone and 0px on desktop. The rendered audit and axe reported zero findings on the initial screen and over-limit payment dialog at each size. Exercised 200% text with the root enlarged and with the root fixed. Final measurements showed no horizontal viewport overflow. Closed browser processes. No HTTP server was started.

## Scope and timing

No outstanding failures in the exercised scenarios. Physical mobile keyboards, other browser engines and simultaneous conflicting edits in multiple tabs were outside this run. No human interruption. Initial test command requests exceeded the connector's 20s yield setting and were reissued with shorter yields before execution. Running test processes were followed to completion. Elapsed wall time includes command latency, testing and the report write. Token usage, generation time and cost were unavailable.

Observed working time was 592 seconds. Runner epoch seconds from first command date -u at 2026-12-12T06:28:35Z to report write at 2026-12-12T06:38:27Z.
