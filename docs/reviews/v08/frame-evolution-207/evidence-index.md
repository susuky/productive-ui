# Frame Studio 207 evidence index

Paths below are relative to `evidence/v08/frame-evolution-207/` unless another path is written explicitly.

## Source and original inputs

- `source-before/`: all eleven canonical preimage files.
- `inputs/`: complete204 native workspace and two authored original PNGs.
- `preimages.json`: original paths, sizes, and direct-copy results.
- `source-changes.json`: all eleven files; four candidate changes; every canonical file still equals its preimage.
- `docs/reviews/v08/frame-evolution-207/candidate.patch`: exact source patch without a Git/index operation.
- `candidate-relative-links.json`: final relative product asset-link result.

## Full native restore

- `before-raw-import-comparison.json`: baseline reproduction.
- `after-import-native.json` and `after-import-reload-native.json`: actual UI exports.
- `after-import-native-complete-raw-comparison.json` and `after-import-reload-native-complete-raw-comparison.json`: complete recursive ordered comparisons, including the actual export timestamp difference.
- `after-raw-import-comparison.json` and `after-raw-import-reload-comparison.json`: detailed native sections and original media results.

## Status, native editing, and originals

- `status-before-native.json`, `status-advanced-native.json`, `status-undone-native.json`, `status-redone-native.json`: full UI exports at each state.
- `status-undo-full-comparison.json`, `status-redo-full-comparison.json`, `status-ui-verification.json`.
- `after-status-undone-redo.png`, `after-status-redo-390.png`, `after-status-redo-320.png`: visible Redo.
- `after-next-intake-no-old-notice.png`: new intake after the status action.
- `native-text-undo-redo.json`, `text-next-save-native.json`, `text-next-save-reload.json`.
- `original-media-touch-download.json`: Fit, 100%, native touch pan, and byte comparison of the two UI original downloads.
- `after-download-original-artwork-2048.png` and `after-download-original-portrait-1365.png`: actual downloaded original PNGs.

## Matched screenshots and quote

- `before-default-desktop.png` / `after-default-desktop.png`.
- `before-default-390.png` / `after-default-390.png`.
- `before-default-320.png` / `after-default-320.png`.
- `{before,after}-final-long-desktop-matched.png`.
- `{before,after}-final-long-{390,320}-{list,top,materials,notes}-matched.png` with corresponding geometry JSON.
- `{before,after}-default-200-matched.png` with `{before,after}-default-actual-200.json`.
- `{before,after}-final-long-200-{top,materials,notes}-matched.png` with `{before,after}-final-actual-200-matched.json`.
- `matched-metrics.json`: measured queue, title, material, note, and page widths.
- `after-customer-quote-final.html`, `after-customer-quote-final-default.png`, `after-customer-quote-final-expanded.png`.
- `customer-quote-verification.json`: exact prices and retained quote content.
- `screenshot-inventory.json`: every captured PNG's filename and pixel dimensions, including original-image downloads identified by their filenames.

## Whole-browser/server-stop offline continuation

- `cold-before-native.json` and `cold-before-full-comparison.json`.
- `cold-entire-browser-server-stop.json`: browser closure, server exits, connection refusal.
- `cold-reopen-state.json`, `cold-reopened-native.json`, `cold-reopened-full-comparison.json`.
- `cold-offline-reopened.png`.
- `cold-next-save-native.json`, `cold-next-save-reload-native.json`, `cold-next-save-reload-full-comparison.json`.
- `cold-next-save-result.json`: previous seven complete records/order unchanged; height and updatedAt are the two intended new-record differences; full fields and original portrait survive reload.
- `cold-offline-next-save.png`, `cold-next-save-customer-quote.html`, `cold-next-save-customer-quote.png`.

## Checks, failures, and final process state

- `audit-default-final.json`, `audit-default-final-command.json`, `audit-active-final.json`: final passing accessibility checks.
- `syntax-checks.json`; final JavaScript syntax check also appears in the managed driver output.
- `active-workspace-meter.json`: scoped measurements with explicit candidate selectors.
- `failures.json`, earlier `audit-*.json`, and frozen `candidate-first-*` / `candidate-pre-*` files retain observed failures and revisions.
- `.artifacts/frame-evolution-207/implement-attempt-1.py`: original failed implementation helper.
- `command-journal.jsonl`, `managed-driver-output.txt`, `managed-process-final.json`.
- `server-before.log`, `server-after.log`, `inactive-profile-cleanup.json`, `cleanup-processes.json`.

The final matched capture family is decisive for layout comparisons. Earlier screenshots remain as observations and debugging history. The image ledger lists personally inspected images separately from the capture inventory.
