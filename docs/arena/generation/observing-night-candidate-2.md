# Observing night · candidate 2

Run `observing-night-candidate-2`. Serve the candidate directory over static HTTP and open `index.html`. Run `node check.mjs` there with the existing project Playwright, Chrome and axe dependencies. Tests use an ephemeral loopback port, a fresh context per journey and a separate context for the receiving phone.

## Design and implementation

The desktop queue shows all seven objects beside a persistent target editor. The narrow layout opens that editor directly below the selected object. In temporary populated comparisons, a full-width expanded desktop ledger displaced three targets below the fold, and a two-column phone gallery made the duplicate names harder to scan. The selected layouts keep each catalog ID with its target and move controls. Locally drawn decorative illustrations distinguish the two clusters and the two nebulae with shared names.

The array defines order. Search narrows the displayed rows, while moves apply to the full queue. Next opens the first planned object and clears the search if needed. Recording a result leaves the editor on that object for notes or correction. The browser saves changes immediately. Download JSON transfers all fields, and Open asks before replacing the local night.

## Observations

- Exercised Chrome 152.0.7977.82 at 1440 × 900, 390 × 640 and 320 × 480. Tested keyboard moves with retained focus, touch moves, both duplicate names, compact catalog ID search, multiline notes, filtered export, reload, correction of both result types, empty search, invalid import, cancellation, handoff and all targets complete. Compared parsed downloads against the entire expected object including untouched neighbors and the synthetic flag.
- A first handoff to a phone removed its editor along with the previous list. Moved the editor out of the list before replacing it and replayed the transfer through a subsequent edit, reload and export.
- Fixed a desktop download control name mismatch and narrow text wrapping at 200%. The final active-state axe and rendered interface audits returned zero violations and findings respectively at all three sizes. Also ran rendered checks at 200% text with the root scaled and fixed.
- Confirmed the result buttons retain their horizontal position and width on recording. Checked sequential changes across open tabs, offline edits on an already loaded page, a failed storage write and recovery of the prior saved state after reload.

## Scope

Touch checks used emulated phone viewports. Handoff uses a downloaded file. The app holds one current night per browser and path. Simultaneous edits in different devices are not merged. Artwork is illustrative. No external resources or live sky calculations are used.
