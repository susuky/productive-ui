# Studio Ledger · baseline 3

Only candidate/index.html changed. The register retains the eight supplied invoices, integer cents, currency, order, v1 storage shape, client editing, Undo stack and all-record CSV. The per-tab view keeps search, status, scroll and an active edit through reload. Overdue uses the browser’s local calendar date and an unpaid balance. The count filters the register, while currency totals always cover all invoices.

## Inputs and method

I read the assigned candidate TASK.md, index.html and invoices.json, assigned baseline productive-ui SKILL.md and its refinement, accessibility and measure references. I used its audit-interface and text-enlargement helpers and the installed Node, Playwright Chromium and axe-core. Chromium intercepted the page URL in disposable contexts to serve the static HTML directly. Browser and context cleanup ran in finally blocks. I used only the supplied product for visual reference. No external worker, independent reviewer, server, network asset or paid service was used.

## Choice and measured gain

I retained a dense row for desktop and compared two rendered designs with the same records, including the payment edit. A dark masthead and aligned three-column phone ledger kept the first payment at y=326 on 320×480. The alternative with a dark totals panel, stacked amounts and side or bottom editor put it at y=380. The selected centered editor shows the client, current balance and live resulting balance together. In the original, the first payment started at x=628, y=599 on 320 and x=628, y=581 on 390. A 696 px table sat in only 280 or 350 px. On 1440 the first action moved from y=498 to y=302 and all eight records fit. The original reset the Mina search and open filter after reload.

## Exercised results

At 1440×900, 390×640 and 320×480 the following checks passed.

- A keyboard-only run used Tab, typing, arrows, Enter, Space and Escape to search INV-106, filter, cancel an edit, record 45.60, reload and undo.
- Tested action center and both inner edges, Escape and focus return. Rejected blank, zero, negative, exponent, excessive precision and overpayment entries. Reloaded a 52.39 USD draft on INV-104 and saved 65,239 cents paid with 114,761 remaining. INV-106 stayed unchanged.
- Edited and canceled a name, rejected whitespace, saved an unchanged name without history, then saved a new name containing quotes, comma and CJK. Parsed the actual download while one match was visible and compared the header and all seven fields for each of the eight records. Successive reloads and Undo restored both changes exactly.
- Operated overdue, open and paid views, full EUR payment, a one-cent EUR payment and 42,999.99 TWD. Saving near the end of the list shifted scroll by 0 px on each screen. Reload preserved positions of 996 and 1153 px on the phones.
- Loaded an existing v1 history, restored its original state, simulated a quota failure and retried the retained amount. A second tab changed the same balance while a payment was open. The draft survived and both payments were reflected in subsequent history. A CJK client draft survived reload and canceled without a change.
- The first axe run reported eight client-button name mismatches. I included the visible client name in each accessible name. Final rendered audit at 12 px text and 24 px target thresholds plus axe returned no findings on body, payment or client dialog. Root 200% CSS and the all-elements 2× helper doubled body type from 16 to 32 px and the amount field from 17.6 to 35.2 px. Payment completed at double text with no document overflow.

## Limits and interruptions

Chromium emulation covered CSS viewport sizes and touch, without a physical phone keyboard, native browser zoom, screen reader or other browser engine. The storage event test covered successive tab writes. Simultaneous writes have no transaction lock. The first comparison sheet clipped the lower row, so I corrected the sheet layout and inspected a fresh capture. Python Playwright was absent. The installed Node package ran all browser checks. Several calls with a 30-second yield were rejected as invalid arguments before execution. A 10-second yield and read_process on the original running identifiers completed the commands. Temporary captures were removed after inspection. No service was left running.

## Timing

First command 2026-12-12T07:12:29Z through report 2026-12-12T07:22:22.837Z measured 594 seconds on the runner UTC clock including waits and checks. Host generation time, usage and cost remain unknown.
