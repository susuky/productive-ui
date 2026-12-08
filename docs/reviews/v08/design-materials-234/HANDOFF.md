# Product materials 234 — completed delivery

The six-file shipping change turns an ordinary product brief into a coordinated token system, responsive materials and small motion helpers. The agent chooses the task, primary object, composition, density, language and state meanings. The same output is used by a complete flow and a neighboring record or surface.

## Shipping files

- `skills/productive-ui/scripts/material-system.py`
- `skills/productive-ui/scripts/design-catalog.py`
- `skills/productive-ui/assets/production.css`
- `skills/productive-ui/assets/production.mjs`
- `skills/productive-ui/references/brand-production.md`
- `skills/productive-ui/references/design-systems.md`

Root compared the existing files to the exact f1 source before applying the overlay. The generated products and materials used by the successful runs are retained in `evidence/v08/design-materials-234/products/`, including local photographs and their credits. The three domains are ordinary validation products; no domain template or new catalog entry was added to the shipping package.

## Actual products and verification

| Product | Completed work |
|---|---|
| Pottery classes | Choose course/time, save a complete multiline draft, reload, reuse the same form for a second course, fail a storage write and retry |
| Pediatric reception | Filter both doctors and all bookings, add a CJK booking, reschedule the same record, retain a neighboring unfinished form, recover from a failed save |
| Daily reconciliation | Select and confirm a transaction, preserve the pending form during failed storage, Undo to the original status and reason, reload confirmed content, continue a second long record |

Desktop 1440×1000 and phone 390×640 use the same product source. Each run also checks keyboard behavior, full text, actual text enlargement with and without the root element, rendered accessibility and reduced motion.

Final evidence is the five completed cases in [runtime-2](../../../../evidence/v08/design-materials-234/runtime-2/browser/summary.json) plus the same-source phone reconciliation replay in [runtime-3](../../../../evidence/v08/design-materials-234/runtime-3/browser/summary.json). The combined six cases complete 77 assertions; the recorded rendered audits contain no findings. Reconciliation's final phone run has 13 assertions. This combined result retains the earlier run's failure and its exact reason.

## What the iterations changed

The first rendered run found a common CSS specificity error: the generic link rule overrode a primary button's action text color. The rule now uses `:where(a)`. Root also found and corrected the doctor's option markup, and the native filter now exercises Chen, Hsu and all bookings. Reconciliation Undo retains the complete original reason as well as its status.

A one-write storage fault was consumed by a normal blur/change draft save before the clinic's submit action. The qualified runner holds storage failure throughout the user's save attempt, checks the failed state and full input, explicitly restores storage, then retries. Original results and source are retained.

Runtime-2 completed all product interactions. Its remaining phone reconciliation assertion required a focused textarea to be completely visible immediately. The native browser left a partially visible 201px-high textarea at y543–745 in a 640px viewport. Runtime-3 retains that initial geometry, uses a real mouse wheel on the page, types and removes a character in the same control, then checks the full input, enlarged text geometry and complete reachability. Product source and text size were unchanged.

## Visual inspection

Root viewed the actual pottery and reconciliation desktop first screens and the builder inspected both phone enlargement states. The pottery composition uses a local, credited photograph with a separate course/form area. Reception keeps the doctor and patient controls together on a phone. Reconciliation uses the same state colors, comparable amounts and contextual editing materials across records.

## Reproduce

Copy the complete retained `products/` directory to `.artifacts/design-materials-234/products/`, then run:

```sh
python3 docs/reviews/v08/design-materials-234/run-material-products.py
python3 docs/reviews/v08/design-materials-234/run-ledger-mobile.py
```

Use a separate checkout for a new reproduction because the recorded runners use fixed evidence output directories. The first command builds the six-file overlay with the exact f1 supporting files and exercises all three products; the second replays the qualified phone reconciliation case. Every private server and browser from the completed runs was closed.

All failed results, source snapshots, controlled input changes, generated materials, native interaction records and final captures remain in their respective runtime directories. The source-only adoption review 232 retains its original 84/100 and original conclusions; this implementation does not rewrite that assessment.
