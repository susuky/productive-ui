# Maple Hall winter supper

Entry is `candidate/index.html` on a static HTTP server with its sibling `supper.css`, `supper.js` and the supplied `supper.json`. Original task and data remain unchanged.

The two layout studies in `studies.png` used the actual supper. I chose three botanical tablecloths between opposing rows of place cards over a ledger. On phones the tables stack. Guests and empty seats both open the picker. Party names stay on the cards. Invalid choices show the reason, including when a swap would move the other guest away from an aisle. Browser storage keeps changes and Undo through reload. Open plan accepts a JSON copy of this event with valid placement changes.

## Verification

Headless installed Chrome 152.0.7977.82, Playwright and temporary loopback HTTP. I inspected renders for 1440 × 900, 390 × 640 and 320 × 480. `journey.mjs` exercised mouse on desktop, emulated touch on both phones, keyboard at each size and corrections near the screen edge. Checks covered blocked moves from both sides, both Ari Lees, actual swaps, unseating, reload and Undo, a full aisle, failed browser writes and retry. Actual downloaded JSON was compared field by field with expected data, loaded with clean browser storage and edited again. Duplicate places and changed guest details were rejected. See `final-journey.log` and `native-1440.json`.

`inspect.mjs` tested the initial plan and both pickers for Kim and seated Ari using the assigned rendered audit and axe. It also ran rendered checks at 200% with the root enlarged and fixed. `first-pass/` retains the initial contrast, control name and text wrapping issues. I removed the color transition on enable, aligned spoken names with visible content and reflowed enlarged names. The shorter phone now shows both Ari groups at once and all Kim’s open-seat choices fit. I replaced a phone toast covering bottom seats with feedback beside sticky actions. The final audit had no automated findings (`audit.json`, `final-inspect.log`). A final mobile scroll adjustment centers the destination, retested in the journey. Servers and browsers closed.

The coordinator supplied fixture, guide and metadata before timing. No implementation help, external services, added dependencies or other reviewers. No interruptions. Wall time includes tool calls, inspection and this report. Host generation and billing metrics unavailable. First submission frozen at the finish recorded in `run.json`.
