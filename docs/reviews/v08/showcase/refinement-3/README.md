# Showcase refinement 3

Margin exposes book titles in the first phone frame and places filtered results directly below the catalogue controls. Afterimage keeps the first phone Add action in view and places room-filtered films directly beneath their controls. These are later repairs to the frozen refinement-2 versions inspected by acceptance reviewers 2 and 3.

## Decisions

Margin compares three actual runnable compositions: [before](before/margin/), [smaller cover cards](cards/margin/), and [final cover-and-title rows](after/margin/). Compact rows keep the complete title and author legible alongside the original cover. The first-visit illustrated identity remains; an active search or category puts results first. The 320 px detail header uses a smaller cover and a two-line title.

Afterimage retains its first-visit feature and gives room-filtered results a compact programme layout. Duration now appears beside the existing time and venue, repeated duration/venue detail rows are removed, and My Day uses a concise inline count and overlap summary.

## Matched measurements

| Actual state | Before | After |
|---|---:|---:|
| Margin 390 px first book title top | 672.91 px | 477.75 px |
| Margin 320 px first book title top | 663.73 px | 488.52 px |
| Margin 390 px filtered title top | 672.91 px | 284.73 px |
| Margin 320 px filtered title top | 663.73 px | 276.73 px |
| Margin 320 px detail description top | 268.53 px | 229.52 px |
| Afterimage 390 px first Add bottom | 646.58 px | 587.45 px |
| Afterimage 320 px first Add bottom | 508.80 px | 488.83 px |
| Afterimage 390 px filtered film title top | 523.67 px | 172.00 px |
| Afterimage 320 px filtered film title top | 425.27 px | 161.00 px |
| My Day phone summary height | 47.00 px | 28.55 px |

The 1440 px unfiltered compositions remain unchanged. Margin's filtered desktop title moves from y 911.39 to 504.39; Afterimage's filtered desktop title moves from 745.19 to 472.64. At 320 px, including the film duration makes the complete detail metadata wrap to two lines; the repeated lower details are removed.

## Actual operations and retained evidence

[capture.mjs](capture.mjs) exercises 15 matched product/viewport/composition cases. Every real saved-list removal/Undo/reload and overlapping-film Keep/Undo/reload passed. The final three hero books also opened their actual matching detail views at both phone widths. There were no page errors.

[prototype-results.json](prototype-results.json) contains the final geometry and outcomes. The first prototype cropped the phone hero books; its measurements remain in [first-prototype-results.json](first-prototype-results.json). The final covers fit inside the same hero area.

The existing Margin and Festival suites both passed, and all nine current showcase captures passed. Raw logs: [composition](composition-final.txt), [Margin](margin-final.txt), [Afterimage](festival-final.txt), [showcase](showcase-final.txt).

[source.patch](source.patch) contains the exact four-file change relative to refinement 2. The before, cards and after folders retain their complete runnable assets.
