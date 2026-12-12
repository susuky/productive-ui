# Seed Library

## Inputs read

- Assigned fixture `candidate/TASK.md` and `candidate/lots.json`.
- Selected guidance `.artifacts/heldout-inputs/frontend-design/SKILL.md`.
- WebCodex ll1 task access instructions.
- The browser and local checks read the newly written `candidate/index.html`, `seed.css`, `desk.js`, `botany.js`, and `offline.js`. I reviewed temporary screenshots of the desktop and phone layouts and removed them after testing.

## Product

The inventory pairs a searchable list with an illustrated packet for the chosen variety. The phone layout keeps quantity and undo within reach while the list scrolls. The handout history stores the original lot IDs so it can also reconstruct the counts after a reload. A local service worker caches the starting inventory and the app. The CSV is generated from all six lots.

## Checks run

- Node syntax checks on all three JavaScript files.
- An ephemeral static HTTP server on the loopback interface and installed Playwright Chromium 159.0.8154.6. Separate contexts at 1440×900, 390×640 and 320×480, with touch and mobile mode for both phones.
- Initial six lots and 107 packets. Case-insensitive tomato search, keyboard Tab, ArrowDown and Enter to select Brandywine, and three packets handed out without changing Black Cherry.
- Rejected zero, negative, fractional, overstock and blank quantities. Checked the empty search and clear action. Checked quantity increment and decrement, then handed out two packets of 紅莧菜.
- Downloaded the CSV while filtered to 紅莧菜 and compared the header and six rows with expected values, including the quoted comma and Unicode.
- Switched the context offline and reloaded. Checked saved quantities, selected a different lot, undid both earlier handouts and checked the restored lots and total. Searched by ID, depleted Oakleaf, red, checked disabled controls, and restored stock.
- Selected Dragon's Tongue by its visible name, handed out four, undid, checked the returned quantity and verified the selected last row remained visible when a search was cleared. Reloaded offline again and checked the undo state.
- Checked viewport dimensions, handout control visibility, and page errors. Early runs exposed a radio target covered by the label and thumbnail. I corrected the target and moved confirmation text away from the phone's scrolling list. The final complete run passed at all three sizes.

## Observations

The runner reported 2026-12-12 05:26:43 UTC on first fixture inspection and 05:34:58 UTC at completion of the final browser run. No unresolved issue was observed in those journeys. Offline reopening uses a service worker after first loading the page on localhost or HTTPS. A plain HTTP LAN address does not enable service workers in Chromium.

```json
{"input_tokens":null,"output_tokens":null,"total_tokens":null}
```
