# Fieldbook fossil catalog

Open `candidate/index.html` from a static HTTP server rooted at `candidate/`. All interface code, SVG artwork and records are local. The supplied `specimens.json` remains unchanged.

## Working design

A museum worker can see locality beside the identifier and taxon while choosing a specimen. The plus button adds an item directly from any result. A second route through the detail view makes the same selection. The teaching tray preserves the order of selection and puts measurements in labelled columns with a length-to-width quotient rounded to three decimals. Opening a tray specimen brings up its record, clearing filters if needed to reveal it. On narrow screens, the detail view replaces the list and a back control returns to it. A scrolling comparison area keeps the download control in reach.

I chose a single study plate and an adjacent list over a grid of identical specimen cards. The collection holds multiple examples of one taxon, so locality deserves space on every line. P052 and compatible Palatino faces carry the taxonomic names in italic. Ubuntu and system sans-serif carry controls, site names and readings. The palette uses ink #122f40, blueprint #103f59, action teal #075d73, mint #d9f5ec, paper #f2f7f7 and white #ffffff. The spiral, shell, segmented trilobite and echinoid are original schematic engravings for the four groups. They are shared by members of each group. Measurements and the calculated quotient provide the specimen-specific comparison.

Selections persist as identifiers under `fieldbook-fossils-v1-tray`. The catalog retains the starter's `fieldbook-fossils-v1` format. The tray and both exports use live saved records. Saving a changed record appends its previous and revised measurements and note to history. Editing and cancelling work on the form until a valid save. `fieldbook-tray.json` contains the selected records in a specimens array. `fieldbook.json` contains the complete catalog and history.

## Checks

I ran `node selftest.cjs` from `candidate/` with Playwright driving headless Chrome 152.0.7977.82 on an isolated loopback HTTP server. The final run started at 08:55:44 UTC and returned exit code 0 with passes at 1440 × 900, 390 × 640 and 320 × 480. Touch events were used on the two phone sizes. The server and browser closed at the end of the run.

- Searched for the shared name, refined by locality, selected across groups, opened the tray from zero results and cleared the filters.
- Checked reload persistence, including a pre-existing local catalog at 390 × 640. Parsed actual downloaded JSON files and compared their contents against the records and edits.
- Tried cancel, zero, negative and blank measurements, then committed two decimal values and a multiline note. Checked the original and appended history, the updated tray and a full export under a filter.
- Removed records, emptied the tray and toggled membership from detail. Used Tab, Space, Enter and Escape to check visible keyboard focus, filling the tray, dialog dismissal and cancelling an edit. Opened a hidden record from the tray.
- Checked document width and row geometry. Reviewed desktop and phone screenshots under `candidate/checks/`. The first pass exposed a mobile remove action on its own row and delayed first-paint thumbnails. I fixed both, tightened the short-screen editor, and reran. A focus test initially used script focus after a pointer action. I corrected it to use an actual Tab key before checking the focus ring.

Coverage is Chrome with emulated touch viewports. No physical phone keyboard or other browser engine was tested.

## Timing

Model gpt-6.3-astra with max reasoning. UTC start 2026-12-12T08:47:12+00:00, recorded finish 2026-12-12T08:56:42+00:00, elapsed 570 seconds including guidance, implementation, all self-checks and tool waits. No interruptions. Token usage and cost were unavailable and remain null.
