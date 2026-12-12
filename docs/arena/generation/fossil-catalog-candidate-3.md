# Fieldbook fossil catalog

Run the static site from `candidate/index.html` over HTTP. The application is plain HTML, CSS and ES modules, using only the original local JSON and browser storage. The additional `tray` property on `fieldbook-fossils-v1` stores ordered IDs. Both downloads resolve saved records at the moment of download. The full catalog JSON keeps the starter shape. Tray JSON contains the selected specimens with all their fields.

## Working surface

On the starter I searched for Dactylioceras, switched to PF-2103, reviewed its prior edit, changed the length and cancelled on all three viewports. Both matches showed only their name and ID, so comparing sites and dimensions required switching back and forth. The new list shows those differences on the same line of work. Desktop uses aligned length and width columns with a common scale across the whole collection, plus a detail panel with a numerical ratio. The four hand-built SVG group illustrations are schematic. On phones, opening a record keeps the list position for return and the tray is accessible from the navigation. Notes and measurements are one save, with unfinished changes available through Resume edit during the current page session.

I rendered two populated options with the same three picks on desktop and touch sizes, one prioritizing the specimen illustrations in a card grid and one aligning the comparison values in rows. Both ammonites are visible together on the 320 × 480 row view. Each card in the other version consumed most of the available height. The final layout uses rows.

## Checks

Run `node check.mjs` inside candidate using the installed Playwright and Chrome. Set `UI_GUIDANCE` to the assigned productive-ui skill directory for the optional rendered audit, axe and 200% text passes. The check uses an ephemeral loopback HTTP server, fresh browser contexts and temporary downloads, and closes its browser and server.

Chrome 152.0.7977.82 passed the following at 1440 × 900 using mouse and at 390 × 640 and 320 × 480 using Playwright touch emulation.

- Search, empty results and reset, pick both Dactylioceras records, filter to Trilobite and Kestrel Creek, add PF-2108, open the tray and parse a native JSON download. Compare every field of the three records with the original fixture. Reload and check the three picks.
- Edit PF-2103. Reject zero and negative width and a blank length, verify saved data and history, cancel and reopen. Enter 35.435 mm, 28.01 mm and multiline notes with punctuation, switch to another specimen and resume. Save, repeat an unchanged save, reload, remove PF-2101 from the tray and compare both remaining complete records in a fresh tray download.
- Check the reopened note and history. Export under the Bivalve filter and compare all eight specimens, original history and both snapshots in the correction. Empty the tray, return and check the retained group.
- Desktop additionally tested visible Tab focus, a legacy store containing a modified note with no tray, and a simulated failed browser write with draft retained, history unchanged and successful retry.
- Ran the skill interface audit and axe on the catalog, populated tray and active editor. Repeated the layout audit with doubled text including and excluding root size. Final checks returned zero axe violations and zero interface findings in all nine states. Horizontal overflow measured zero at both enlargement settings.

The first touch preview exposed a full-size invisible SVG intercepting edit taps. Constraining the definitions SVG and removing icon hit testing fixed the same journey. Axe also led to retaining visible names for rows and a page heading in the standalone mobile inspector.

## Scope and timing

Tests used Chrome emulation with local browser data. Physical keyboards on mobile, other browser engines, screen reader operation and concurrent edits in multiple clients were outside the exercised checks. Drafts are in memory until save or cancel. Reload preserves the committed records, history and picks.

Native gpt-6.3-astra, max. Tool waits and checks are included. No human interruptions. One combined shell write returned INVALID_ARGUMENT and was split into smaller writes. Inference-only time, token counts and cost were unavailable.

UTC working interval from 2026-12-12T09:07:40+00:00 to 2026-12-12T09:17:29+00:00 (589 seconds).
