# Native top-layer measurement repair — 390

**Result: 13 real-browser checks passed, 0 failed.** The original Cue minimal page is unchanged. Its old false positive and invisible-workspace exception remain in evidence/v08/top-layer-measurement-390/cue-minimal-before.json; corrected values and actual hit locations are in cue-minimal-after.json and cue-minimal-bounds.json.

## Observed problem and repair

A native modal stayed visible after its document scrolled 814px. The old clipping walk continued beyond the modal into the scrolled document root, falsely reporting Close as clipped and rejecting the editor workspace. The repaired ancestor walk stops at the active modal, open popover or fullscreen rendering boundary. It still measures clipping within that boundary.

The unchanged Cue page was exercised at 390×844: Close and Save both worked. Three regression cases exercised a native modal with a genuinely clipped internal control, an ordinary modeless dialog whose ancestor still clips it, and an open native popover. Nine existing measurement checks retained their results. The browser exited normally with code 0; see verify.log and result.json.

The CSS top-layer specification describes its rendering boundary; the HTML specification defines modal dialog participation:

- https://drafts.csswg.org/css-position-4/#top-layer
- https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element

## Exact source and replay

The before directory retains the two original measurement modules and original regression file. The candidate directory contains all 60 tested Skill files plus the tested regression file. Full byte comparisons against the tested main tree are recorded in freeze.json. The original driver verify.mjs, original minimal fixture, full first-run output and screenshot remain.

Run from the repository root with its installed Playwright dependency:

    node docs/reviews/v08/top-layer-measurement-390/replay.mjs /path/to/owned/replay-output

The replay uses frozen modules and fixture and writes to the supplied output directory. Its default is .artifacts/top-layer-measurement-390/replay, leaving original evidence untouched. The Chrome executable is the same installed Chromium 159 used by the observed run. REVIEWER-START.md is the neutral entry for a fresh adoption review.

Candidate 374 and Cue 380 retain their original files and results.
