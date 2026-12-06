# Atlas 104 — actual product integration

The six reviewed frontend changes are now running at [Training Atlas](https://app.training-atlas.workers.dev/). The public browser loaded the new JavaScript and CSS with HTTP 200, zero page errors and development authentication disabled.

## What changed in daily use

| Observed problem | Integrated behavior | Matched result |
| --- | --- | --- |
| Editing a historical note changed the time and order shown on Today. | Display and sort by the recorded event time, with the original start/creation time as fallback. | Editing the older session retains its original time, order and selected latest workout. |
| A completed workout left the next workout behind a less direct route. | **New workout** and **View** share the existing action area. | Create and complete the next native session, then read it again after reload. |
| The completed workout was repeated in the page and consumed the short screen. | Keep its title, details and next action together; omit today's duplicate from recent history. | At 390 × 480 with true 2× text, the hero shrinks from 436.98 to 313.58 px. |
| Weight and repetitions no longer lined up when their labels wrapped. | Align the actual input cells at their lower edge. | At 320 px with true 2× text, their vertical difference changes from 33.59 to 0 px. |
| Notes were an icon-only mobile command. | Show **筆記** in the existing command bar. | The native long-note editing journey passes at all eight representative size/text combinations. |
| The completed-set control changed its expanded state without hiding completed rows. | Its **Show / Hide** action controls the rows and retains unsaved edits. | Three completed rows become zero and return to three; their values survive. |

[Builder report and complete measurements](README.md) · [Frozen structured results](results.json).

## Exact integration and checks

All six actual source files matched their saved preimages before integration. The integration copied the completed candidate files, recorded the actual source diff and built from the real project's current source.

- [Integration source](root-integrate-build.py)
- [Actual source patch](root-actual-source.patch)
- [Saved original source files](preimages/)
- [Actual integration record](../../../../evidence/v08/atlas-evolution-104/actual-source-integration.json)
- [Typecheck and production-build results](../../../../evidence/v08/atlas-evolution-104/actual-checks.json)
- [Typecheck log](../../../../evidence/v08/atlas-evolution-104/actual-typecheck.log)
- [Build log](../../../../evidence/v08/atlas-evolution-104/actual-build.log)

Both checks exited 0. The frozen actual build is `.artifacts/atlas-evolution-104/dist-integrated-actual`. Its exercise-media directory shares the original read-only media; there is no duplicate media collection.

The original twelve native records retain their IDs, relative export order, positions, relationships and 987 compared data scalar values, apart from the explicitly authored note insertion. The 4,025-character note becomes 4,052 characters through that intentional edit. The next training session adds four native records; all sixteen are included in the final native export. The complete note and native training remain readable after closing the whole browser and runtime and reopening offline.

Five native RPE selectors report computed `line-height: normal`. Their font sizes double and their native appearance is retained. The literal every-element numeric line-height gate remains **false** in the original results.

## Existing service publication

[Deployment source](root-deploy.py) · [Publication receipt](../../../../evidence/v08/atlas-evolution-104/deployment/deployment.json) · [Public browser observation](../../../../evidence/v08/atlas-evolution-104/deployment/public-browser.json).

The publication replaces frontend assets and switches the index/service-worker files. Prior assets remain available. The service PID, start time, process environment and service configuration are unchanged; there is no backend restart or database write. The actual Training Atlas git index and commits were not touched.

The public observation on 2026-12-06 at 19:31 UTC loads `index-D7C4L7sr.js` and `index-C9tYlMdl.css`. The existing unauthenticated sync endpoint remains HTTP 401.

The preceding independent review's **92.75/100** remains frozen. A new reviewer evaluates the actual integrated build independently; its outcome belongs to its own report.
