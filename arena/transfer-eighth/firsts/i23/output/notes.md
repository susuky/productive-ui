# Northbank loan desk

The original app remains in input/product with its source notice and full data in input. The modified site keeps the original sample script, storage key, loan fields, history entries, download formats and MIT notice.

The first walkthrough is in before.log. At 320 × 480, slip.png grouped the two Jamie Park entries by member and loan while units.png repeated identity on each item. The grouped version keeps each pair of IDs visible. The same gold inventory tags link availability, selection, basket and return. A muted tag and return date mark an individual item that came back. On a phone the status select shares space with search and the loan actions stay in view while scrolling.

## Corrections

- The initial phone search placeholder ran past the field. See first-placeholder.png and initial320.png. Shorter search prompts preserve space for typed queries.
- At double text size, the original member, status and footer labels wrapped into fragments and controls extended into the gutters. See first-audit-large-tools.png and first-audit-large-basket.png against the matching final-audit frames. Reflow now follows the available width in text units.
- first-audit.json and audit2.json retain the axe name mismatches. Reordering the labels by itself left mismatches. The buttons now derive accessible names from their rendered children and provide additional action descriptions separately. final-audit.json covers 18 states plus 36 text-size checks.
- The initial CSV test script was named csv.py, masking Python’s standard CSV parser. first-walk.log records the error. The renamed check_csv.py parsed the real exported file and compared every cell. See verified.log.

## Reproduction

Run the Node scripts from this run directory. host.cjs creates an ephemeral localhost origin under /local/, blocks all other requests and closes the browser and server in its finally block. before.cjs runs against the unchanged source. studies.cjs paints both 320px studies. surfaces.cjs checks the three actual CSS viewport sizes. touch.cjs uses touchscreen actions including the inside edges and form labels. journey.cjs drives Tab, arrows, Enter, Escape and editing keys, downloads both exports and uploads the native workspace in two new browser contexts. Run python3 output/check_csv.py after the journey. errors.cjs covers clipboard input, write failures, the explicit /local/index.html path and a second tab taking an item. asof.cjs exercises a 2027 working date. audit.cjs uses the guide's browser helpers and axe.

The original input, actual exports, first failures, useful rendered states and the passing logs are retained here or under input. A closed draft can be resumed in the same page until Cancel or checkout. Workspace transfer and Undo operate on committed loan records.
