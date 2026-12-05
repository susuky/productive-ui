# Publication integration checks

This integration follows the completed Atlas 16, Kanso 14, Squoosh 9, diagram refinement 1 and ordinary refinement 4 implementations.

The case gallery contains 136 matched views. New current pairs carry their own before/after revisions; older comparisons use historical labels. On a phone, full-size and report links share the existing evidence details. Matched image tops moved from 289.5 → 196 px at 390 width and 309 → 196 px at 320 width.

The initial integration replay recorded 75/83 checks passing. Eight failures read text from a closed details element; gallery-followup.py opened the actual disclosure and all eight revision checks passed. Both attempts remain saved. Squoosh's ten comparison choices, their before/after images, URL return state and diagram files also passed.

The static case render makes the current change, check and report link readable without JavaScript. The actual normal gallery still changes product/view interactively. See static-case-render.json.

Source checks passed after classifying the detached upstream README snapshots as archived reference material; their original relative links remain untouched. The source checker continues to report these historical references separately.

Pages now builds from docs while keeping original browser ZIPs in the repository. The local build published 738,689,039 bytes and left 261,691,747 bytes of existing archives in git. No frozen evidence was removed or recompressed. See pages-build.json and scripts/build-pages.py.
