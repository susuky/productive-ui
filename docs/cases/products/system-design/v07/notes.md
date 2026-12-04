# System Design · v07

## What changed

Playback controls precede the live diagram in both DOM and keyboard order. The desktop four-role linear trace reads left to right; branching topologies retain their structure. Compact role names and values are larger, and the active role has a stronger outline.

After independent review, the phone reading controls share a single 60px header: menu, reading mode, bookmark, completion and search all retain 44px targets. The existing theme selector moves into the drawer header while reading and returns on wider layouts or the course home. The same elements and event listeners are retained.

Next-unit navigation now follows the lesson in the reading flow and shows the full destination title. At 320×568, the initial frame exposes the actual graph; the aligned diagram frame displays the complete narrative without a fixed footer covering it.

## Source and comparison

The original D:\projects\learn_cs\system-design-notes working tree was clean before and after the work. Implementation took place in an isolated copy.

Changed files:

- source/scenes.js
- source/scenes.css
- source/reader.js
- source/reader.css

The actual build retains 24 chapters and 122 topics. Normal and single-file offline editions rebuilt successfully. Public screenshots reuse the original fictional upload-task fixture; the real interactive diagram, controls and source content structure remain intact.

Matched viewports: 1440×1000, 390×844 and 320×568. The diagram pairs show the same aligned workspace. Before images remain the original comparison; current images were recaptured after the independent review.

## Checks

Six focused browser journeys passed with zero browser errors, covering all three widths:

- Next, previous, direct step, reset, play, pause and condition changes. On phones: theme selection through the drawer.
- Bookmark, note, reload, next unit, chapter view, unit view and offline request checks.

Additional geometry checks verify the 60px phone header, controls inside it, in-flow pagination and a visible live graph in the initial frame. The original six-case normal/offline continuity suite passed in the first refinement pass; the focused suite above was rerun after the header/navigation change.

The exact source patch passes git apply --check against the isolated baseline.

## Reproduce

Use matching before/ and current/ source folders under an isolated root, apply change.patch in current/system-design-notes, and run python build.py there. The browser script requires Playwright and Chrome.

Run from Productive UI:

    python scripts/verify-learning-refinements-readers.py --root <isolated-root> --phase current --product system-design --verify

Use --chrome to select Chrome. The product filter leaves DSA captures untouched.
