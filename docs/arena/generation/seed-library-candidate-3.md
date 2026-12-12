# Seed Library

Serve candidate/index.html over static HTTP. The seed packet panel pairs a botanical print with one seed mark per original packet and a quantity stepper. The compact list and handout area on phones keep the selected variety and remaining stock together. Search accepts crop, variety, year and lot ID. Press Enter in search to edit the selected quantity. History and Undo use the browser's local storage.

## Inputs and scope

Read candidate/TASK.md, candidate/lots.json, the adjacent run.json and the assigned productive-ui/SKILL.md, references/art-direction.md, scripts/audit-interface.mjs and scripts/text-enlargement.mjs. Used the WebCodex task skill, system font queries and installed Playwright and axe packages. The runtime read my own HTML, CSS, artwork, app, worker and test scripts. The original task and data are unchanged. No external services, reference fetches or additional reviewers.

## Checks

Run node ../render.cjs and node ../journey.cjs from candidate. Each starts a temporary loopback server and closes it and Chromium. Compared a full illustrated grid with an inventory list and selected packet at desktop and phone sizes. The list exposed all six varieties at 390 × 640 and aligned both counts. Screenshots and test scripts live beside this report.

At 1440 × 900, 390 × 640 and 320 × 480, Chromium passed cold inventory checks, keyboard selection, tap or click on labels and illustrations, draft switching, invalid quantities, complete depletion, immediate reload, offline reload, cross-lot Undo, empty search, failed storage writes and recovery, and sequential changes from another tab. Python's CSV reader compared the downloaded filtered export against all six original records and updated balances including commas and Chinese text.

Initial checks found a narrow inventory, accessible name mismatches and 5–9 px horizontal overflow with enlarged text. Fixed the list sizing and labels. Replayed an over-stock error on the fourth row at 320 × 480 and verified that the selected row stays fully visible. Final rendered audit reported zero findings for initial and active screens and both 200% text modes at each size. Axe reported zero violations in the exercised state.

## Remaining limits

At 320 × 480 scroll the list for later varieties. Enlarged text uses document scrolling. Offline reload uses a service worker after a successful initial load on localhost or HTTPS. Tested in Chromium. Truly simultaneous writes in different tabs may conflict.

## Timing

584 seconds. Runner Unix wall-clock seconds from first fixture command (date +%s) to builder report creation (Python time.time). Includes tool waits and self-checks. Start 1797058839, end 1797059423. No interruptions. Host generation duration, token counts and cost unavailable and left null.
