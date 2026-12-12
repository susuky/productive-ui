# Seed Library · baseline 3

Built a static seed desk with six original botanical SVGs, full-inventory CSV and persistent undo. The assigned inventory stays unchanged. The handout history in local storage drives figures by lot ID. A service worker keeps the static files available offline after an initial load on localhost or HTTPS.

## Material used

Read candidate/TASK.md, candidate/lots.json, run.json, the assigned baseline productive-ui/SKILL.md, and relevant sections of references/art-direction.md, frontend-engineering.md, measure.md and accessibility.md. Ran the routed scripts/audit-interface.mjs and scripts/text-enlargement.mjs. Checked installed fonts and Playwright/axe availability. The WebCodex task skill supplied connector instructions. The browser exercised the new index.html, garden.css, botanical.js, library.js and offline.js. No external design references or other submissions were opened.

## Design and observed checks

Compared a three-column illustrated card grid with a ruled inventory next to a selected seed packet. Chose the latter for stable aligned stock counts, a larger illustration at the handout point and more readable mobile rows. First mobile layout pushed Undo below the viewport, ending at 603 px on a 480 px phone. Constraining the scroll area to the inventory put Undo at 480 px and kept 209 px of list visible. Fixed a CSV label mismatch, cropped illustration and cramped enlarged column headings.

Exercised local Chromium on 1440×900, 390×640 and 320×480. Used keyboard selection, touch, search, clearing no matches, rejection of blank, negative, zero, decimal and excess quantities, handout of 4 Brandywine and 8 Oakleaf, stock exhaustion, reload, undo while searching 紅莧菜 and second undo. Parsed the actual filtered-view download with Python csv and compared all 42 data values against lots.json and expected transactions. Tested blocked storage writes, retry with the entered value, disconnected reload, offline handout and correction. Also verified simultaneous writes from two tabs and offline return in the same Chromium profile after closing the browser and HTTP server.

Axe and the rendered audit returned no findings on the post-handout screen at all three sizes. Inspected accessibility names and screenshots. Operated Undo and Give at 200% type with root, fixed root and direct-text modes, and resized the active final lot through CSS breakpoints with its pending quantity retained. At doubled text on a short phone, vertical scrolling is needed for the lower controls. Physical phones and screen readers were not tested.

## Timing

No interruptions to the working session. The first two-tab test used the wrong Playwright context setup. Repeated with an explicit shared context successfully. One early measurement output was partial, so the final measurements were collected in full. Closed test servers and browsers. No host usage counters were available.

Runner UTC wall time from date +%s on first fixture command (1797058528) to builder report via Python time.time(), seconds at integer resolution, including checks and tool latency. Observed 584 seconds.
