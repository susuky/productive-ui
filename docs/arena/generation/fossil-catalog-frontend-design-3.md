# Fieldbook fossil catalog

The static entry is `candidate/index.html`. Serve the candidate directory over HTTP. The browser loads its local JavaScript, CSS, four original illustrations and the existing eight-record fixture. The release adds no dependencies or services.

## Study-table workflow

The catalog lists each taxon with its accession, locality and measurements. The plus beside a result picks it without opening the record. A checked control removes that pick. Catalog search and group choice survive a visit to the tray. The tray follows selection order, uses a common scale for both measurement bars, and reports length divided by width to three decimal places. PF-2101 and PF-2103 illustrate why this matters. The Jet Steps specimen measures 38.45 × 31.2 mm, ratio 1.232. The Mill Beck specimen measures 37.85 × 29.65 mm, ratio 1.277.

A large plate printed on a blue grid gives each group a recognizable silhouette. The four drawings illustrate groups and have no measurement scale. Exact measurements are printed separately from the illustrations. At a short mobile viewport, details open in a dedicated view and the navigation stays reachable. A pair of complete comparisons fits at 320 × 480. Both catalog and tray offer editing. The editor groups both measurements and the note in one save. History shows both versions, newest revision first.

## Local data and output

- The original catalog key `fieldbook-fossils-v1` retains the starter's specimens and history format. The original fixture is unchanged.
- `fieldbook-fossils-tray-v1` stores an ordered array of IDs. The tray, charts and exports read current records. Removing a pick affects only this array.
- `fieldbook.json` contains the entire catalog and history with any filters active. `fieldbook-tray.json` contains the complete selected records in a specimens array. The downloaded file is ready to attach to a message. Data stays in the browser until a user downloads a file.

## Observed checks

`checks/browser.cjs` launched Playwright with the installed Chrome 152.0.7977.82 channel against a temporary server bound to an ephemeral port on 127.0.0.1. The final run passed at 1440 × 900, 390 × 640 and 320 × 480. Browser and server closed. Console results are in `checks/results.txt`. The checks directory contains screenshots, parsed JSON examples from the actual downloads, and the offline illustration source. The candidate runs independently of this directory.

- Searched the shared taxon, narrowed by group, selected two records, tested the empty filter state, reset, searched by formation and selected a third record in another group. Removed one in the tray. Found both original bivalves on returning to that filtered catalog.
- Tested zero, negative and blank measurements, Cancel and Escape. Saved state matched its prior contents in these cases. Saving an unchanged legacy record left its history untouched.
- Corrected PF-2103 to 45.675 × 33.125 mm and saved a two-line note. Checked the earlier history entry, the appended prior and revised values, the updated record, the complete download while filtered and the tray download after reload. Made a second correction to 44.4 mm in the tray. Removed all picks and verified the eight catalog records remained.
- Loaded an earlier-format saved catalog with an extra historical revision of PF-2108, retaining both the old and revised multiline notes. Exercised touch taps in mobile emulation and visible keyboard focus with Space on desktop. Selected all eight records, compared all eight exported objects against the saved catalog, removed PF-2108 and observed seven after reload.
- Checked the document width against each viewport for the catalog, tray, details, editor and all-eight tray. Inspected screenshots and simplified short-screen action labels to keep the second comparison visible. An initial self-test queried a duplicate control name across hidden and active views. Scoping that locator to the visible tray resolved the test error.

Chrome's mobile emulation covered the requested sizes. Physical-device keyboards and other browser engines were outside this run. The charts are relative to the largest current tray measurement. The numeric fields and JSON preserve the saved values directly.

## Timing

One uninterrupted builder session, using elapsed UTC on the remote project host. This includes tools, implementation, the failed test locator, revisions and the final retest. See `run.json` for timestamps and elapsed whole seconds. The host provided no model-token, cost or inference-duration metrics.
