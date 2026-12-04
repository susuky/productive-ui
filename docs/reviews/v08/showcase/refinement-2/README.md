# Showcase refinement 2

The first full cold acceptance review observed a tall Margin entrance and a phone conflict panel that delayed the actual Afterimage schedule. This iteration keeps each product's original typography, colors, local artwork and behavior while making the working content appear earlier.

## Margin

The book display remains interactive. Its composition is shorter, the repeated invitation copy is removed, and the existing The shelves navigation remains the phone catalog entry. All three featured books still open their actual details. The catalog's category filters, bookmark state, reservation form and saved reload continue to work.

| Viewport | First catalog cover top, before → after |
| --- | ---: |
| 1440 × 900 | 880.53 → 643 px |
| 390 × 640 | 654.48 → 464.52 px |
| 320 × 568 | 585.67 → 473.34 px |

The first catalog titles remain below the initial fold; this pass brings their covers and selection surface into view. The original tall hero is preserved under before-margin.

## Afterimage

The conflict heading displays the exact overlapping interval and duration once. The two existing Keep actions retain complete film titles and share a row on phones. Both saved film rows then remain visible at 320 × 568 and 390 × 640, with their time, original artwork, venue and remove action.

| Viewport | Second saved film bottom, before → after |
| --- | ---: |
| 1440 × 900 | 809.80 → 641.81 px |
| 390 × 640 | 713.50 → 539.39 px |
| 320 × 568 | 744 → 532.19 px |

Both phone choice buttons are 54 px high. No film data or conflict calculation changed.

## Reproduction and outcome

Matched screenshots and raw geometry use identical application state and viewport before and after. See before-geometry.json and after-geometry.json. Capture replay: scripts/capture-showcase-refinement-2.mjs.

The completed Margin replay passes its 10 workflow checks and 9 audit states. The completed Afterimage replay covers saving, resolving both actual overlapping intervals, undo, persistence, offline file delivery, read recovery and denied-write retry. Its default and active states at three sizes have zero audit findings. Neither final replay records a page error.

The initial capture import error and two old-copy assertion failures are recorded in replay-notes.md and their original output directories. Only the two exact text selectors changed to the new compact interval format; the successful product actions remain required.

source.patch contains the three modified source files relative to the exact before copies. The working apps are under docs/studies/margin and docs/studies/festival.
