# Seed Library | first submission

The app opens at `candidate/index.html` on a static HTTP server. Inventory is loaded from the six original lots. Each handout stores its lot ID and quantity in local storage, and undo removes the latest entry. A service worker caches the local app files on localhost or HTTPS for offline revisits.

## Files consulted

- Supplied project material read: `candidate/TASK.md` and `candidate/lots.json`.
- Files written and served during browser testing: `candidate/index.html`, `candidate/library.css`, `candidate/library.js`, `candidate/botanicals.svg` and `candidate/offline.js`. The original input files remain unchanged.
- Temporary screenshots reviewed: `screen1440.png`, `screen390.png`, `screen320.png`, `after1440.png`, `after390.png` and `after320.png`. They were removed after testing.
- The test process used the installed Playwright package and headless Chromium. I checked the location of the adjacent run metadata with a directory listing.

## Executed tests

I served the candidate on loopback from a temporary in-memory Node HTTP server. Playwright used isolated contexts at 1440×900, 390×640 and 320×480. The phone contexts used touch and mobile emulation. The following checks passed at all three sizes, including a rerun after adjusting the layout.

- Counted six accessible lot options and 107 initial packets. Filtered to both tomatoes, selected Brandywine, and checked that giving three left Black Cherry unchanged.
- Tried an empty quantity, zero, negative, decimal, overstock, exponent, letters, a plus sign and surrounding spaces. Enter did not submit any of these. Tested the plus and minus controls and a valid handout.
- Matched Oakleaf, red with mixed case, gave the final eight packets and checked that further handouts were disabled.
- Searched for 紅莧菜, downloaded CSV through the UI and compared all six text rows including the quoted comma, apostrophe, Unicode, IDs, years and packet counts. Verified that the active query stayed in place.
- Recovered from an empty search, waited for service worker readiness, set the browser offline and reloaded. Confirmed saved quantities, undid lettuce while filtered to basil, reloaded again and undid the tomato handout.
- Used keyboard navigation from search through radio selection, Tab to quantity and Enter to hand out five. Cleared search, reached the last lot, gave all its packets and undid the handout.
- Checked key control bounds and horizontal overflow. Reviewed desktop and mobile screenshots. The final run also clicked a variety by its visible name and verified all six rows fit the 390×640 list without scrolling.

## Remaining issues and timing

No unresolved test failures. At 320×480 the inventory scrolls while the handout controls remain visible. Phone tests used Chromium emulation.

The runner reported 2026-12-12 05:26:48 UTC during the fixture read and 05:35:00 UTC at the end of the final browser run.

```json
{"input_tokens": null, "output_tokens": null, "total_tokens": null}
```
