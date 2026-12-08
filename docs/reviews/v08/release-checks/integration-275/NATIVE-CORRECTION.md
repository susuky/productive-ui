# Native editor test alignment and mobile Transfer correction

The original Check workflow run 48051820963 failed eleven editor scenarios after formatted editing became the default. `#note-body` is the explicit Markdown-source mode; formatted content is now editable by default. Tests now use the visible Markdown source command where exact Markdown assertions are required, the Documents picker for document selection, and the current Outline menu. The complete saved content, drafts, Undo/Redo, failed-storage state, native exports, reload and mobile flow assertions remain. A new native default-formatted-edit test exercises ordinary keyboard input, Save and reload at 1440 and 390.

## Actual product failure exposed by the unchanged user flow

The qualified local suite passed 24 of 25 editor/inbox tests and exposed a separate real defect. On the 390px document list, the Transfer summary was inside `.heading-actions`, whose containing `.workspace-heading` had `display:none`. Its actual dimensions were 0 × 0. The captured original failure remains in `evidence/v08/release-checks/integration-275/native-transfer-before/`.

`placeTransfer()` now uses the existing `.notes-list-head` on a phone document list. The native control is 44 × 44 and shares search/New. The exact failed landing-to-workspace cleanup flow now completes; the imported pending document remains intact. [Unaltered native comparison](mobile-transfer.html).

The responsive regression checks also require a visible, reachable 44px Transfer entry before opening phone documents at 320, 390-short and other existing viewport cases.

## Executed source and verification

The isolated working snapshot came from `1bb4df9d9263f8ec6f36f4594baeaf681fcc54e9`, with only these recorded source overlays:

- `scripts/verify-demo.mjs` — current visible interactions, complete preserved assertions, default formatted editing coverage and phone-list Transfer regression.
- `docs/demo/demo.js` — place Transfer in the existing phone list work row.
- `docs/demo/index.html` — request the updated JavaScript version.

The existing complete `npm test` command exited 0 in that isolated snapshot: demo, quality, arena, product case viewer, studies, margin design, queue journeys and festival. Demo passed 25/25, quality 14/14 and arena 4/4; subsequent verifiers also completed. Its original full log and exact overlays are under `evidence/v08/release-checks/integration-275/native-suite-qualified-3/` and the adjacent `.log` file. The final added responsive assertion is exercised separately under `native-responsive-final/` and by the committed CI workflow.

The initial setup failure, omitted-static-asset diagnostic, original hidden-Transfer failure and corrected native executions remain preserved. Source snapshot reports copied before a stopped chain reached a verifier are historical source artifacts; only the actual executed command log and its completed native measurements establish that attempt's outcome.

The formal Training Atlas and Kanso applications were not modified by this correction.
