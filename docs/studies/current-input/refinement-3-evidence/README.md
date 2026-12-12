# Ordinary-product refinement 3

The three apps now include the changes selected from the rendered candidates after ordinary cold review 12. The final replay completed at **2026-12-05 02:26 UTC** with **59 passing checks and zero application page errors**.

- [A — coffee journal](../new-product/refinement-3/app/)
- [B — release queue](../existing-product/refinement-3/app/)
- [C — volunteer scheduler](../continuation/refinement-3/app/)
- [Final observed results](runs/20261205T022602Z/results.json)
- [Reproducible runner](replay.py)

## Selected changes

| Case and matched state | Refinement 2 | Refinement 3 |
| --- | --- | --- |
| A: date at 390 × 400, computed text sizes doubled | 132 px input with 24 px text; year visibly clipped | 205.19 px input with the same 24 px text; complete date visible |
| A: saved long bean name at 320 × 568 | Origin and bean concatenated as the main title | Bean is the primary title; origin remains in the existing list and detail metadata |
| A: short capture | Origin, roaster, roast, and process precede tasting | Bean, method, and tasting come first; bean details and recipe share the existing optional section |
| B: selected REL-107 at 1440 × 900 | 1,012 px list / 370 px detail | 801.31 px list / 580.67 px detail |
| B: complete visible releases | 8 desktop; 5 at 390 × 664 | 8 desktop; 5 at 390 × 664 |
| B: owner assignment | List selection saves; detail requires Save | Both selections save; existing pending work and failed saves retain an explicit Save or Retry |
| C: editor at 390 × 400 with doubled text | 175 px scrolling field region beneath a fixed title | 296 px scrolling region includes the title, which can scroll out; Close and Save remain reachable |
| C: schedule and native time input | Schedule uses 24-hour text; en-US input shows AM/PM | Display follows the browser locale; stored times and CSV remain HH:mm |
| C: 320 px with doubled text | Side-by-side time and title | Time moves above the full-width title when enlarged type needs the room |

### A — identity and quick capture

The actual saved title “週六晨光・阿里山” was compared with the origin-prefixed title using the same three personal records. The bean-first candidate removes repeated place names from the primary identity. The origin remains visible in the existing metadata, including the detail view.

The first capture section now leads directly into tasting. Opening an existing record with optional metadata expands that section, preserving origin, roaster, brew method, dose, water, grind, and other values. The date width follows its rendered type size.

Importing personal notes retires only examples whose actual fields still equal the original seed. A changed favorite, archived state, text, or flavor list prevents retirement. The existing status message offers **保留示範** to restore retired examples while retaining imported work. The replay changed a favorite on an example whose sample flag remained true, imported all three personal records, and observed that the changed example survived unchanged.

### B — finish the selected release

Three actual desktop compositions were rendered: the original split, a 1.38:1 split, and equal columns. The 1.38:1 route gives the selected release sufficient room while retaining the list’s scanning priority and all eight complete rows. Equal columns were kept as a comparison artifact.

The assignment control now appears before the release note on desktop and phone. Selecting an owner saves from either location. A pending value brought from the actual refinement-2 session remains visible as **Unsaved changes** with Save. A failed write retains the chosen value and Retry. The pending-export summary now uses **1 release** for a one-record view.

### C — keep the editor usable when text grows

On short viewports the session title and fields use one scrolling region. The footer stays available for Close and Save. Ordinary-height editors retain their established composition.

Time text follows `navigator.language`, matching the native editor’s observed en-US and en-GB conventions. Formatting changes the display; calculations, stored values, and CSV use the existing HH:mm values. The AM/PM text is 12 px normally and 24 px in the doubled-text run. The time column grows with its content. A font-relative container rule moves time above the title when the side-by-side arrangement would split a word such as “Toasters.”

## Before and after

All final comparison images use the same saved records, selected release, viewport, and enlargement method.

| Comparison | Before | After |
| --- | --- | --- |
| A personal list, 320 px | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r2-list-320.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r3-list-320.png) |
| A short capture | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r2-capture-short.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r3-capture-short.png) |
| A enlarged date | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r2-date-200.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-r3-date-200.png) |
| B selected desktop release | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r2-selected-desktop.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r3-selected-desktop.png) |
| B selected phone release | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r2-selected-phone.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r3-selected-phone.png) |
| B phone queue | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r2-queue-phone.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-r3-queue-phone.png) |
| C short enlarged editor, scrolled | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-r2-editor-short-200-scrolled.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-r3-editor-short-200-scrolled.png) |
| C phone schedule | [r2](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-r2-phone-320.png) | [r3](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-r3-phone-320.png) |

Additional final evidence: [B migrated pending owner](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-migrated-pending.png), [B single-record export recovery](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/B-singular-export-recovery.png), [A changed example retained](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/A-import-retains-changed-example.png), [C doubled en-US](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-clock-200-en-US.png), [C doubled en-GB](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-clock-200-en-GB.png), and [rendered exported rota](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/runs/20261205T022602Z/screens/C-exported-html-phone.png).

Original candidate images remain in [screens](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/screens). The early R3-B-after-balanced-detail.png contains the detail entry animation; the final matched images above wait 220 ms and show settled text contrast. The equally split B candidate is [here](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence/screens/R3-B-candidate-2-equal.png). C’s tested `lang` attribute candidates retained AM/PM in the native en-US control; browser-locale display was selected instead.

## Operated checks

The final runner exercised quick capture, editing existing metadata, favorite changes, archive and Undo, importing and restoring examples, reimport and reload, and the actual coffee JSON download. B exercised real refinement-2 pending-state migration, both owner selectors, failed storage, the one-record export confirmation, the downloaded CSV contents, reload, archive and Undo, and empty-search recovery. C exercised unfinished name and note recovery with a blank end time, saving, a conflict and suggested available slot, reload, six-row CSV, shareable HTML, rendering the downloaded HTML on a phone viewport, Undo, and both tested browser locales.

The final run’s [downloads](runs/20261205T022602Z/downloads/) and [saved states](runs/20261205T022602Z/states/) retain the actual outputs. The original three review states are copied into [fixtures](fixtures/) for repeatable input.

## Reproduce

Serve the repository’s `docs` directory on port 5840, then run:

```sh
python docs/studies/current-input/refinement-3-evidence/replay.py
```

A different docs origin can be supplied with `--base-url`. Python Playwright and Chromium are required. Each invocation creates a timestamped directory under `runs/`, records its runner source, captures images and downloads, and writes `results.json`. Text enlargement doubles each element’s computed font size and pixel line height; it does not use screenshot scaling.

## Preserved attempts and review boundary

The final run is `runs/20261205T022602Z`. Four earlier runs retain their failure output and runner source:

| Run | Harness correction |
| --- | --- |
| 20261205T021908Z | Return from the phone detail view before using the list’s All filter. |
| 20261205T021952Z | Select the actual record containing origin and dose; the first stored record was the short latte. |
| 20261205T022048Z | Await the asynchronous file import before reading persisted records. |
| 20261205T022208Z | Use a block-bodied browser function when installing the storage-failure simulation. |

The earlier passing run `20261205T022315Z` is also retained. Its final screenshot reading revealed the enlarged C title wrapping problem, which was then corrected and replayed in the final run.

The implementation worker initially wrote 19 post-review candidate files under `docs/reviews/v08/ordinary-final-cold-12`. Those files were copied successfully and moved here so implementation evidence has its own location. [The move record](moved-from-frozen-review.json) lists every original and new path. The cold review’s verdicts, criterion ledger, provenance, review-era actions, and screenshots remain in that review directory. Refinement-2 apps remain unchanged.

[Implementation events](actions/refinement3-events.json) retain the earlier incorrect “All active 8” locator attempt, the rejected oversized stdin payload, commands, candidate measurements, and subsequent corrections. These are implementation records; the next independent review can judge refinement 3 directly.

## Repository verification

All three final JavaScript files passed Node syntax checks. The repository check returned exit code 0; its complete output, including retained historical snapshot-link messages, is in [verification.json](verification.json). No tracked refinement-2 changes were observed.

[Original screenshots](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-3-evidence) follow the paths recorded in this study.
