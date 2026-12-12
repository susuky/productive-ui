# Fieldbook fossil catalog

Run `fossil-catalog-frontend-design-1`

## What changed

Built the catalog in native HTML, CSS and ES modules. A compact catalog row shows the taxon, ID, locality and measurements, with a separate tray toggle. The desktop reading pane and small-screen detail view share the same editor and edit history. Mobile has a persistent way back to the filtered catalog. I chose an illustrated reference plate over a grid of cards because the two pairs of specimens with identical names need ID and site in the browsing view.

The teaching tray compares current records by ID in pick order, including a length/width ratio rounded to two decimals for display. The browser stores only the tray IDs at `fieldbook-fossils-v1-tray`. The catalog and history still use the original `fieldbook-fossils-v1` format. Tray JSON contains complete selected specimens. Full JSON includes all specimens and the full edit history. The fixture was left intact.

## Reproduction and checks

Serve the candidate directory over static HTTP and open `index.html`. From this directory, `node check.cjs` runs the browser checks using the installed Node Playwright and Google Chrome with its own ephemeral loopback server. The optional `--screens` flag captures the main states in the current directory. Server and browser close on exit.

All three fresh contexts passed with Chrome 152.0.7977.82 at 1440×900, 390×640 and 320×480. Checks included keyboard focus and Escape, mobile taps, search by ID, taxon, locality and formation, group changes and empty results, adding across filters, comparison, removal, reload, cancel, rejecting zero, negative or missing measurements, decimal corrections with multiline notes, older and new history, no-change save, full and tray JSON content, all eight picks, existing starter-format local data, browser errors and horizontal overflow.

I inspected the screenshots, shortened the search hint, moved mobile return navigation into the top bar and retested. The mobile tray stacks comparisons vertically and scrolls inside the dialog for larger selections. Original local SVG drawings illustrate fossil groups. They are schematic and use no physical scale. The measured values and ratio are the basis for quantitative comparison. The checks covered Chrome and emulated touch sizes.

## Timing

No task interruptions. Tool waits, local runtime discovery and the repeated checks are included in elapsed time. Native generation telemetry was unavailable. The generation fields remain null.
