# Fieldbook fossil catalog · fossil-catalog-candidate-1

Completed. Serve the candidate directory over HTTP and open `index.html`. The application uses local HTML, CSS, native JavaScript, original SVG illustrations and the supplied `specimens.json`. No build or external requests are needed.

## What changed

- The original search for Dactylioceras displayed two IDs with the same name. Identifying the sites and measurements required switching detail views. Both rows now show the sites, length and width together. Add each with its plus button. The teaching tray compares picks across queries and groups, including a length/width ratio, with direct access to corrections.
- Desktop shows the list alongside an inspector. The phone view uses the whole width for either comparison or editing and returns to the prior list position. In the 320 × 480 tray three complete rows fit, including both Dactylioceras specimens. I compared it with a temporary card grid on desktop and phones. The grid broke the alignment when locality names wrapped. I kept the list and removed the alternate preview.
- Picks are ordered IDs under `fieldbook-tray-v1`. Current records and history use the original `fieldbook-fossils-v1` structure. The tray JSON contains the corresponding complete records in selection order. The catalog JSON includes the full data and edit history. Removing a pick leaves the specimen available in the catalog.
- A draft follows its record during navigation. Save writes both positive measurements and the note together. History captures the before and after values when a field changes. Failed writes leave the draft available for retry.

## Checks run

Used an isolated loopback server and fresh Playwright contexts. Initial baseline reproduction used the default bundled browser, then was repeated using Google Chrome 152.0.7977.82. All delivered app journeys, previews and audits ran on Chrome 152.0.7977.82. Browser and server instances closed at the end of each test.

- `node test.cjs` passed at 1440 × 900, 390 × 640 and 320 × 480. Phone journeys used taps. Cases covered existing saved state and edits, keyboard focus, taxon, formation and locality search, group filtering, cross-filter selection, draft recovery, invalid zero and negative dimensions, cancel, decimal corrections, multiline notes, unchanged saves, history, removal, filter restoration, reload and empty states. Both downloads were opened and parsed independently. Assertions compared the selected and complete records with saved data and original neighbors.
- `node storage.cjs` passed a simulated local write failure and retry, propagation of edits and picks between two tabs, a near-edge selection on the last row and keyboard submission.
- `node check.cjs /home/nvidia/ping/productive-ui/.artifacts/confirmation-guidance/candidate/skills/productive-ui/scripts` passed. The initial rendered tray had numbers offset from column labels, the phone search placeholder was truncated and axe flagged accessible names and the mobile heading. I corrected these and repeated the same states. Final rendered audit and axe returned zero findings and zero violations across catalog, tray, detail and editor at all three sizes. Document width stayed within the viewport at normal size and in both 200% text tests for catalog, tray and edit. I inspected the initial, selected, comparison and edit screenshots.

## Scope and timing

The illustrations denote fossil forms. The lengths and widths come from catalog data, and the comparison ratio is displayed to two decimal places. Drafts are in memory for the page session. Records and tray picks persist in the current browser. Transfer uses JSON download. I tested sequential changes between tabs. Simultaneous edits to the same value use the last save.

No external interruptions. Elapsed wall time in run.json includes inspection, implementation, testing, tool waits and reporting. Native token, cost and model generation measurements were unavailable and remain null.
