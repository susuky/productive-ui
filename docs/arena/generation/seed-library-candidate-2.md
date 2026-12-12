# Seed Library

Serve candidate/index.html on localhost or HTTPS. Handouts are recorded in local storage for that path. The worker caches the app and starting inventory for offline return after first load.

## Inputs and decisions

Read candidate/TASK.md, candidate/lots.json and the adjacent run.json. Read .artifacts/heldout-inputs/candidate/skills/productive-ui/SKILL.md and the opening 60 lines of its scripts/audit-interface.mjs and scripts/text-enlargement.mjs. Imported both scripts for the browser checks. Used the installed Playwright and axe packages and checked local font family names.

Implemented candidate/index.html, style.css, app.js, specimens.js and offline.js. The supplied lots.json is unchanged. Compared a 3×2 illustrated gallery with a ledger and large specimen on desktop, and the equivalent two-column gallery and list on phones. The ledger keeps packet counts aligned and shows both tomatoes together. A dedicated scroll area on short phones keeps the active variety, quantity and correction within reach.

## Checks

Ran the app through an ephemeral local static HTTP server in headless Playwright Chromium at 1440×900, 390×640 and 320×480. Exercised label selection, touch targets, keyboard radio navigation, quantity entry and stepper, Enter to give and Undo, search, no results, multiple drafts and two consecutive undos. Checked six lots and 107 packets, rejected blank, zero, negative, fraction, nonnumeric and over-stock inputs. Gave three Brandywine packets, checked Black Cherry remained untouched, searched 紅, downloaded CSV and compared all six quoted rows including Oakleaf, red and 紅莧菜 against the inventory. Exhausted the Amaranth, reloaded offline, filtered to lettuce and undid the original Amaranth transaction. Checked a simulated storage write failure, retry, and a second tab undo.

Initial audit identified 18–19px radio controls and desktop axe identified a visible label mismatch for export. Enlarged the control to 24px within the clickable row and aligned the export name. Compared cold and active screenshots, ran auditInterface and axe, and exercised 200% text with and without root scaling. A layout iteration moved the footer out of the initial phone viewport. Replayed after constraining the list.

Final normal-size checks passed at all three sizes with zero recorded page errors, zero automated audit findings in cold and filtered states and zero axe violations in the active state. At 390×640 all six rows and the footer fit. At 320×480 three rows fit and the list scrolls to the final row. See builder-screens for working screenshots, including the earlier layout and the two compositions.

## Remaining issues and timing

At 200% text, the desktop packet headline can wrap partway through Brandywine. Short screens need page scrolling as well as inventory scrolling at that scale. Browser checks used Chromium emulation. Physical phone keyboard behaviour was not exercised.

One attempted browser test hit the runner's process limit. Its follow-up image requests preceded file creation. The full suite then ran successfully, and its temporary server and browser closed. Exact host generation duration, token use and cost are unavailable.

Observed working interval was 574 seconds. Runner Unix time in whole seconds from date -u +%s in first shell command to report write. Includes browser checks, tool latency and runner contention.
