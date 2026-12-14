# The Paper Window

The call position is an ID independent of filter, row index, cue number and called membership. A jump changes only that ID. A repeat call remembers whether the cue was already in the called set. Moves use the full sequence, with adjacent cue names visible before committing. Each committed command stores its own inverse. Local storage and the JSON handoff use the same model. Corrections enter that model on Save. Closing the editor with X keeps an in-memory draft on that cue until the page closes. Cancel drops the draft.

## What drove the layout

The [QLab 5 workspace overview](https://qlab.app/docs/v5/fundamentals/workspace/) and its [annotated workspace image](https://qlab.app/docs/images/qlab5/workspace/workspace-diagram.png) were inspected as published documentation. The cue list retains its place while the operator sees standby, notes and a dedicated GO control. This desk pairs those elements with a persistent following cue drawn from full running order.

In alternatives.png the first pair keeps GO at y=411 on a 320 × 480 phone. The second pair places GO in the scrolling sheet, moving from y=166 to 190 as the trigger grows. The chosen arrangement reserves a stable thumb position and carries the following cue into the calling surface. A focused desktop sheet stays alongside it. The light beam, sound wave and fly rig are original SVGs.

## Evidence

- review-1440-opening.png and review-1440-active.png show the desk. phone-calling.png and phone-sheet.png show native-scale viewport crops, and enlarged.png shows 200% text.
- rehearse.log covers all 24 cues on every viewport. flow-final.log covers the desktop keyboard, actual downloads, separation of duplicate numbers, close and reopen, and import through two more clean browser contexts. check-csv.py independently reads final-handoff.csv alongside its corresponding JSON.
- touch2.log covers touchscreen input on both phones including both edges of GO, correction, movement, Undo, reload and download. recovery.log covers a nested move during a draft and an intentionally failed storage write followed by Retry.
- audit-checked.json reports the rendered audit on initial, editing and phone sheet states, axe on the base states, and both text-enlargement modes. The runner served only site at a nested path. Tests blocked external requests and closed browser and HTTP server in finally.
- Initial evidence retained in first-*, audit-first.*, touch.log, touch-320-touch-error.png and explore-first.log. The prototype initially reused a script declaration across documents. A fresh document fixed it. The first desktop duplicated Undo. An icon lost its accessible name at 320 px. Enlarged filters clipped text. These were corrected. Searching 12. matched a third cue through its note. The phone test now uses 12.5 to isolate the intended pair.
