# Native cold review 21 — observation method

## Product and order

The review began from the ordinary Traditional Chinese iPhone journal request and frozen candidate a3fa2a8bf3a135096426839f6047ebd6ad3c5177. The rubric and original 1,656-character multilingual body were committed at 2026-12-05 14:52:50 UTC (4ab533ef). The supplied screenshot assessment was committed at 14:54:13 UTC (f6412a62), before project/test scaffolding was read. That visual-only score remains 16/20.

The reviewer inspected the Xcode project and shared scheme solely to attach an independent XCUITest runner. The original app implementation was not edited or read to design the interaction journey. Each CI attempt compiled the runner, then replaced its app product with the supplied Afterlight-simulator.app.zip executable before test-without-building. This makes the observed application the delivered binary. Each run created a new iPhone 16 Pro simulator, installed the app, and recorded its fresh container path. No app-specific sample or reset launch arguments were used.

## Independent content and checks

The long title, body, unique search token, and final reading marker were written before viewing product screenshots. The body includes Traditional Chinese, English, Japanese, Korean, Arabic, Greek, emoji, punctuation, and paragraph breaks. A second work entry has an independent retrieval marker. Immediate and reopened editor values are compared against the whole original string. Screenshots and accessibility trees are retained to distinguish content presence from visible layout quality.

The journey tests the first empty start, entering a long draft, terminating the app, discovering and reopening the draft, saving, terminating again, opening the saved record, reading to the end, editing, finding a unique body marker, a no-match search, adding a work, and finding that work through its parent exhibition. The same saved long content is then inspected at accessibility-extra-extra-extra-large Dynamic Type. Actual screenshots determine the visual judgment; test success alone does not settle layout quality.

## Attempt history

| Attempt | Native run | What happened | Evidence treatment |
| --- | --- | --- | --- |
| 01 | 47533334411 | Fresh delivered app opened and the new-exhibition form was explored successfully. | Original logs, screenshots, AX trees, environment, and runner source retained. |
| 02 | 47534454064 | Disabling host network services interrupted GitHub runner control. The step was cancelled and artifact upload failed with ENOTFOUND. | Full workflow log, run metadata and exact attempted harness retained. Exported UI artifacts remained on the runner and were not delivered. No product result is inferred. |
| 03 | 47536124252 | Original long text entered exactly. Relaunch exposed a visible Continue writing action. The test incorrectly searched for a Draft label, stopped before save, and caused the dependent large-text reader test to open an editor instead. | Raw normal/large logs, exported original screenshots/AX trees, and exact harness retained. The selector failure is attributed to the reviewer. Visible empty-state and AX5 editor defects are separately documented. |
| 04 | 47537835398 | Full journey repeated from a new simulator with the observed resume-new-visit identifier. | Only the locator changed. Original content and assertions remained unchanged. Result will be recorded when complete. |

## Network observation design

The bounded offline follow-up uses a separate new simulator and the same supplied app. Xcode startup and opening an empty editor occur online. A reviewer-only localhost control endpoint then records and removes the host's actual default Internet routes immediately before the note is typed. Before removal, a detached restoration process must acknowledge its scheduled 90-second deadline. The local control endpoint does not intercept application responses.

The independent native test requires an actual external URLSession request to fail before writing and again after save, termination, relaunch and reopening. It restores the routes immediately after the second probe, with the detached deadline covering an interrupted test. Route observations, control timestamps, restoration logs and a successful post-restore external probe are retained. This case establishes the observed short offline write/save/reopen scope.

## Exposure boundary

Productive UI's installed skill, its package evidence, Figma/DTCG handoff evidence, and competitor sources remain unread until the Phase 1 product verdict is written and committed. The subsequent package review will use the parent's published main revision 30618517c06e83e094aae76712bcd64a9c007d35. It will retain the Phase 1 product judgment unchanged.
