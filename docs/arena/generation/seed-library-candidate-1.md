# Seed Library

Serve `candidate/index.html` at a static HTTP origin. The six original records in `lots.json` total 107 packets. Handouts persist as an ordered local journal. On localhost or HTTPS, the first visit also caches the application for offline reopening.

## Inputs

Read `candidate/TASK.md`, `candidate/lots.json`, the selected `skills/productive-ui/SKILL.md` and `references/frontend-engineering.md`. Used its `scripts/audit-interface.mjs` and `scripts/text-enlargement.mjs` in Playwright. No outside design assets.

## Checks

- Rendered both the list with an illustrated seed packet and a card grid at 1440×900, 390×640 and 320×480. Kept the list for direct stock comparison and an inline phone action.
- Passed the Chromium workflow at each size, including keyboard selection of the second tomato, invalid and excessive quantities, empty search, per-lot drafts, stock exhaustion, offline reload, successive Undo, two-tab refresh and failed storage with retry.
- Parsed actual downloads with Python CSV and matched all seven fields for all six lots, including the comma and Unicode, while filtered and with zero search matches.
- Corrected accessible names and enlarged-text overlap. Axe reported zero violations in the active state at all three sizes. The rendered audit reported no findings at default and both 200% text settings. At 200% the full search hint extends past the narrow phone field. Its accessible name remains available.
- Closed the browser and server, reopened the same profile offline at 320×480, reversed the last lot, gave a different variety, reloaded and downloaded the inventory successfully.

The project-relative working directory was accepted after the initial absolute path was rejected. No tool interruption.

Observed working time was 585 seconds from the first successful input read (05:21:21 UTC) through this report.
