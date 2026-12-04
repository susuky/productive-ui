# Kanso iteration 8: reading hierarchy and canvas return

On desktop, choosing a canvas uses the available workspace rather than keeping the note list open. Its existing reveal control returns to the exact search, scroll and selected note. On phones, source cards use the original heading and paragraph hierarchy, and an original-note return recovers a visible canvas even if the viewport changed while the canvas was unmounted.

| Matched observation | Before | After |
|---|---:|---:|
| Desktop canvas width | 943.98 px | 1,223 px |
| 390 px source heading height | 64.25 px | 27.625 px |
| 320 px source heading height | 64.25 px | 55.25 px |
| 320 px source-return card left / top | 311.99 / 443.70 px (clipped) | 16 / 267.34 px (fully visible) |
| Same daily-use replay | 24/35 | 35/35 |

Existing saved-card migration passes 10/10, camera/caret preservation 59/59, and graph preservation 60/60. The selected-card viewport replay passes as well. Actual source links, text IDs, saved card positions and widths are preserved. The existing card height may change to accommodate the hierarchy. No real user account is mutated during these tests.

[Matched baseline](baseline-results.json) · [Candidate replay](regression-results.json) · [Existing cards](existing-card-results.json) · [Camera and caret](camera-caret-preservation.log) · [Graph](graph-preservation.log) · [Selected canvas](canvas-selected-preservation.log) · [Incremental patch](refinement.patch).

[Canvas before](evidence/replay-before-selected-canvas.png) · [Canvas after](evidence/replay-after-selected-canvas.png) · [Source return before](evidence/replay-before-canvas-immediate-mobile-return.png) · [Source return after](evidence/replay-after-canvas-immediate-mobile-return.png) · [Heading before](evidence/replay-before-heading-390.png) · [Heading after](evidence/replay-after-heading-390.png).

Production Docker build and normal deployment completed. The initial health request occurred before startup and returned connection error 56; the subsequent container check reported healthy and /api/health returned ok=true. A separate iteration-8 synthetic reviewer workspace responded HTTP 200. No new independent aesthetic score has been assigned.
