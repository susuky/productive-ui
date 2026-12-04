# Data Structures & Algorithms · v07

## What changed

The lesson question, reasoning disclosure, practice, recall, notes and next-unit navigation now form one continuous section. The existing controls and their event listeners move with the active lesson. Chapter view returns the action group to the chapter end.

Next-unit navigation is in the reading flow, with the complete destination title. It no longer covers reasoning or practice content. Practice is the strongest action; recall and notes remain adjacent. At 320px, all three controls fit in one row.

The cream paper, forest green identity, Chinese reading measure, chapter navigation and saved learning state remain intact.

## Composition decision

Two desktop compositions were rendered with the same fixture. The side-workspace alternative is preserved in `alternative-aside-desktop.jpg`. The inline sequence was selected: it keeps the code example on one line, gives the reasoning more room, and carries the reading order naturally into practice and the next unit. The same sequence works on a phone.

## Source and comparison

The original `D:\projects\learn_cs\data-structures-algorithms-notes` working tree was clean before and after the work. Implementation took place in an isolated copy.

The patch changes only:

- `source/shell.html`
- `source/reader.js`
- `source/reader.css`

The actual build retained 25 chapters, 177 units and 73 topic categories. Both normal and single-file offline editions were rebuilt successfully.

Screenshots reuse the original public lesson paragraphs, question and answer. Matched viewports: 1440 × 1000, 390 × 844 and 320 × 568. The `*-reasoning.jpg` pairs show the same open disclosure and surrounding actions.

## Checks

Six focused browser journeys passed with zero browser errors:

- At all three widths: open reasoning, start the real lesson exercise, and return to the lesson.
- At all three widths: bookmark, note, reload, next unit, chapter view, unit view and offline request checks.

The existing continuity suite also passed all six combinations of normal/offline edition and 1440/390/320 widths. It verified exact bookmarks, note persistence, mobile target sizes, export/import into a fresh browser context, and removal merging.

## Delivery

`change.patch` is the exact incremental source diff. `source.json` records the original clean source state and isolated location. `verification.json` contains the browser results. The full owner course content remains outside this public case.

## Reproduce

Use the recorded source snapshot in matching before/ and current/ folders under an isolated root, apply change.patch inside the current product folder, and build each reader with python build.py. The browser scripts require Playwright and Chrome; the Hub script uses the application’s Python runtime dependencies.

Run from the Productive UI repository:

```sh
python scripts/verify-learning-refinements-readers.py --root <isolated-root> --phase current --verify
```

Use --chrome to select a Chrome executable. Screenshots reuse the included fictional fixtures and are written under the isolated root’s evidence/ folder.
