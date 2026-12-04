# Training Atlas: the workout and its daily context

The active workout keeps its original destination, progress and entered values. When the existing advice is simply “依原課表” for today’s active workout, that link sits in the existing status row. Consequential recovery guidance and explicit decisions keep their fuller advice area. Health values, quick links, energy and the weekly trend use quieter dividers instead of a separate rounded frame around each block.

The narrow default layout places recovery and sleep beside each other; saved custom layouts retain their chosen order and widths.

| Viewport | Continue-training button bottom, before | After | Earlier |
| --- | ---: | ---: | ---: |
| 1440 × 960 | 517.39 px | 481.55 px | 35.84 px |
| 390 × 640 | 343.27 px | 301.67 px | 41.59 px |
| 320 × 568 | 343.27 px | 301.67 px | 41.59 px |

At 390 × 640 the recovery, sleep, HRV and resting-heart-rate values appear above the bottom navigation. At 320 × 568 recovery and sleep are both visible together. Their values, route destinations, the original 2/12 workout progress and all configured block widths/order match the captured baseline.

## Actual verification

- 20/20 operational checks passed: viewport shrink/expand with the exact active set/value/caret, completion and next set, completed-exercise folding/reopening, exact persisted weight/reps/RPE, completed-session reload, custom order/half width/hidden choices, Save/Cancel, and restoring the original layout through its controls.
- 26/26 value, destination, layout and actual navigation checks passed. Both the inline plan and Continue training opened the same existing workout.
- All eight test-created records were removed; original workout and layout were preserved.
- TypeScript and both normal preview/main production builds exited 0. No page errors or horizontal overflow were observed in the completed capture/journey runs.

The first extra navigation probe expected an href on Continue training. That existing control is a button with client-side navigation, and it did navigate to the correct workout. The failed probe is retained; the corrected probe checks its actual resulting URL against the existing workout destination.

## Evidence

- [Desktop before](before-1440.png), [desktop after](after-1440.png)
- [Phone before](before-390.png), [phone after](after-390.png)
- [Small phone before](before-320.png), [small phone after](after-320.png)
- [Three composition comparisons](prototype-results.json), [final actual measurements](after-results.json)
- [20 operational checks and cleanup](journeys.txt), [26 preservation/navigation checks](preservation-and-navigation.json), [first probe retained](preservation-and-navigation-first-attempt.json)
- [Actual capture replay](capture.py), [journey replay](journeys.py), [source patch](source.patch)

The before/quiet/compact prototypes used the same fixture, clock, locale, routes and viewports. Final after captures come from the actual rebuilt source without injected styles. Source snapshots preserve the two changed files against their pre-existing worktree contents.
