# Training Atlas — iteration 15

## Outcome

The three deductions in the frozen daily review now have local fixes. The original review remains **90/100**, frozen at 2026-12-05 00:22:44 UTC. This iteration records implementation and verification; the next independent reviewer assigns the next score.

| Operated case | Iteration 14 | Iteration 15 |
| --- | --- | --- |
| Save at the bottom of the workout, 390×420 | The saved card was at y = −1495, outside the viewport; focus did not identify it. | The saved card is focused at y = 66, completely below the fixed header. Enter reopens it. |
| Reopen saved workout, 390×420 | First weight input started at y = 496.66. | First weight input starts at y = 311.67, a gain of about 185px. |
| Custom recovery range, 320×568 | Date form remained open; graph began at y = 659.80. | Applied range is closed; graph begins at y = 464.43, a gain of about 195px. |

## Changes

- Save carries the saved session ID into the history route. The matching card receives focus and scrolls below the header after it mounts. The ordinary history date, page and detail mode stay in the route, and an explicit analysis return retains its selection and scroll.
- Recovery uses the existing collapsible period editor. Opening and dismissing Custom retain the selected historical point. Apply closes the form. Escape returns focus to Custom.
- A completed workout's summary is opened from the existing command row. Its values and source links remain available in the existing modal; the editable set list no longer follows a large summary card.

Only five product files changed. [changes.patch](changes.patch) is the exact difference from the already dirty files saved in source-before. The repositories were not staged, reset or committed.

## Matched evidence

Both sides use the same fictional account, session values, viewport and task. For the before side, an isolated browser context loaded the preserved iteration-14 HTML/assets at the same fixture origin. The API remained the fictional fixture's normal API. The after side loaded the normal current build. This kept the data and interaction constant while changing the build.

| Case | Before | After |
| --- | --- | --- |
| Saved workout | [390×420](before/matched-workout-short.png) | [390×420](after/matched-workout-short.png) |
| Save → history | [390×420](before/matched-save-history-short.png) | [390×420](after/matched-save-history-short.png) |
| Custom recovery | [320×568](before/matched-recovery-custom-320.png) | [320×568](after/matched-recovery-custom-320.png) |

Exact positions are in [matched-geometry.json](matched-geometry.json). The original iteration-14 screenshots are also retained in before/. The build itself is preserved at /tmp/atlas-v08/dist-iteration14-cold11. Full release identity is in [provenance.json](provenance.json).

## Verification

- Real browser save, history focus, Enter reopen and reload retained **3 recorded sets and 9 planned sets**. Recorded weights remained 65, 65 and 67.5kg; the unfinished fourth weight remained 69.5kg.
- The summary opens on a short phone and Escape restores its trigger focus.
- Custom range Apply closes the editor. Opening and Escape retain November 3 within November 1–December 2. Visiting that night's sleep and browser Back restores the same custom range and point.
- Workout and recovery were captured at 1440×900, 390×640, 320×568 and 390×420 with zero page overflow.
- npm run build and npm run typecheck passed.
- The focused save/planned/history suite passed **16/16**, including storage failure/retry, statistics, retained history filters and explicit analysis return. The first test run expected the old plain history URL; the assertion now checks the intended saved-record destination. Both runs are retained.
- The rendered interface audit found zero findings on the operated recovery surface. The workspace measurements are evidence of geometry and sampled pointer reachability.

The normal server processes on 3001 and 3015 were retained. Current build assets were copied to the preview static root. The normal and preview entries and https://app.training-atlas.workers.dev/ all returned HTTP 200 with **index-De9dbirb.js**. Existing asset files were retained for already open tabs.

## Fresh reviewer fixture

Run this from the existing captured worker with a new private output directory:

```sh
/home/nvidia/miniforge3/bin/python /home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py /tmp/atlas-iteration15-REVIEWER_UNIQUE
```

The command prints the setup path. Read setup.json privately; it includes baseUrl, at, activeId and the storage-state path. Load that storage state in a new browser context, block service workers, use zh-TW and Asia/Taipei, and set the browser clock to at. Start at baseUrl. The normal fixture origin is http://127.0.0.1:3015. The private setup and storage state must stay outside evidence.

The fixture uses a new fictional account and does not stop or replace either Atlas server.
