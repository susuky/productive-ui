# Training Atlas iteration 8: a recorded set survives immediate reload

Review 4 reproduced a completed-set intent lost when the browser reloaded before the asynchronous local write acknowledged it. The entered values survived, but the set stayed a draft. The existing SetLogger now retains an explicit record intent in the same tab, replays it through the existing revision-aware repository if necessary, and clears it after acknowledgement. No new confirmation or visible control is added.

| Real browser operation | Previous build | Iteration 8 |
|---|---|---|
| Record then reload in the same browser task, 67.5 kg × 7, RPE 8 | Draft | Completed |
| Actual pointer click then reload, 70 kg × 6, RPE 8.5 | Draft | Completed |
| Wait for completion then reload, 72.5 kg × 5, RPE 9 | Completed | Completed |

All three candidate records were subsequently read from the server with exact values and completed status. The test removed its six synthetic records. Browser page errors: zero. The old build's three observations are preserved; its later sync-button probe failed before the server read. The candidate uses the actual mobile Device & sync dialog.

TypeScript and production build pass. Seventeen recording and retry/recovery unit tests pass, including validation, duplicate clicks, the configured rest timer and stale-owner callbacks. The test's older row-control assertion was updated to check that the existing edit control opens the media and delete actions in its disclosure. The actual rebuilt preview and main service are deployed; both served the same entry asset, and main returned HTTP 200.

[Before results](immediate-reload-before/results.json) · [After results](immediate-reload-after/results.json) · [Before reload](immediate-reload-before/after-0.png) · [After reload](immediate-reload-after/after-0.png) · [Actual pointer before](immediate-reload-before/after-1.png) · [Actual pointer after](immediate-reload-after/after-1.png).

Source: training-atlas/apps/web/src/components/SetLogger.tsx. Actual replay: training-atlas/tests/setlogger-immediate-reload.browser.py, with a dedicated synthetic account on the preview instance. Prior review scores remain unchanged.
