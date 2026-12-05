# MEND refinement 2 — operated validation

Completed on 2026-12-05 UTC. Implementation follows the frozen independent review; it does not revise that review's scores.

## Result

The reported MEND defects are fixed in the new continuation. The operated flows complete with no unresolved functional check and no browser page error.

The title input retains all 112 test characters. Closing the editor exposes a draft count in the existing header status and Resume on that session's existing action. Reload preserves the title and multiline note; Resume opens the changed field directly. An unchanged close creates no draft.

The dialog's accessible name is the session title. At actual 200% text, time fields stack and retain full values and their clock affordance. Before/after widths are 103 → 258 px at 320 × 360 and 136 → 328 px at 390 × 400, with 32 px text, DPR 1 and page scale 1. Volunteer cards become one column, preserve busy times, and remove repeated visible Available text. Normal desktop notes and volunteer names are 14 px, and all six seeded sessions remain visible at 1440 × 900.

## Completed work

- A 112-character title and 599-character draft note were entered, closed, resumed after reload, and saved. Existing save normalization trims surrounding whitespace, producing a 598-character saved note with all content and line breaks intact.
- A browser-only fixture made local schedule writes throw a storage exception. The committed schedule stayed unchanged, the draft survived reload, Retry succeeded after removing the fixture, and Undo restored the original sessions and original history length.
- A quick-note draft survived close and reload through the same Resume row action. Saving cleared the draft status and preserved the note.
- An ordinary session title and an added volunteer survived reload.
- Priya stayed with Clothes worth keeping; Tom covered Toasters & kettles. Overlaps fell from two to one, all six sessions remained covered, and their original times stayed unchanged.
- A note draft made before that cover change resumed with Tom still assigned. Saving the note retained the newer cover.
- Actual CSV and HTML files were downloaded. CSV parsing verifies six rows, Tom's cover and exact multiline notes. The HTML file renders all six named sessions.
- At every required viewport, overview width stays within the viewport and closing an unchanged editor creates no draft. At both short viewports, enlarged editors fit width and volunteer choices use one column.
- Time edits survive viewport changes and resume after reload. Tab does not enter the background schedule while the native modal is open. Escape returns to the row action after the native close event completes.

## Evidence and interpretation

[validation.json](validation.json) retains all 55 recorded checks, including five exploratory assertions resolved by more precise checks. Those corrections concern an arbitrary body-height threshold, surrounding-whitespace normalization, compact coverage text, the article-based export structure, and the native asynchronous focus return. Each records its resolution. No unresolved failure remains.

[events.jsonl](events.jsonl) retains raw action code, timestamps, observations, screenshot paths and harness errors. Browser traces are under `traces/`; screenshots under `screens/`; downloaded CSV and HTML under `downloads/`.

The before app is refinement 1 and the after app is refinement 2. Both were operated in isolated browser contexts. Matching screenshots use the same viewport, session and actual text scaling. The source patch is stored with refinement 2.

JavaScript syntax validation exits 0. The repository link gate exits 1 for imported reference documents elsewhere in the review tree; [check-output.txt](check-output.txt) contains the output. No application file from an earlier continuation was changed.
