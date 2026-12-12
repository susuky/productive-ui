# Fieldbook fossil catalog

Improve the catalog I use at our museum study table. When two specimens share a species name, I need to see which site each came from and how their proportions differ. I currently copy measurements onto paper each time I assemble a teaching tray. Let me pick specimens across searches and groups, compare them together, remove a pick and send the tray to a colleague. Keep my picks when I reload.

The tray should show each specimen's catalog ID, taxon, locality and both measurements in millimetres together. Keep the measurements current when I correct a record. Removing a specimen from the tray leaves it in the catalog. I want a JSON download of the tray with the complete selected records in a `specimens` array.

The working starter uses eight fictional specimens in `specimens.json`. Keep search, group filtering, details, edit history, cancel, saving and the full JSON download. Preserve all IDs, scientific names, context, decimal measurements, notes and earlier edits. Save length, width and multiline notes together. Both measurements must be positive. Cancelling or leaving a measurement invalid must preserve the last saved record and history. Keep prior and revised values available in history. The full download includes every specimen and all history regardless of filters.

Read existing local data under `fieldbook-fossils-v1`. Keep its `specimens` and `history` fields compatible with the supplied starter. Add whatever local tray state you need.

Use local assets and native HTML, CSS and JavaScript. Deliver a working `index.html` and its files in this directory for an ordinary static HTTP server. Keep data locally in the browser. Use clear control names, visible keyboard focus and touch controls. Support 1440 × 900, 390 × 640 and 320 × 480 without a page-wide horizontal scroll. Choose the design yourself.
