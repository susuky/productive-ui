# Afterlight refinement 3

The current downloadable app uses the successful native refinement 40 source. It gives more room to write at the largest actual accessibility text size and presents visits in calendar-date order, including backfilled visits and later date edits.

## Actual before and after

| Task | Before | After |
|---|---|---|
| Empty work form at maximum accessibility text size | Note area 263.33 pt; title and artist shown twice | Note area 449 pt; one visible name per field; details in the existing toolbar |
| Original visit dates | 11/29 Night Fragments is the home hero | 12/06 Between the Tides is the home hero |
| Same-day visits, including relaunch | Stored relative order | Same stored relative order |
| Original notes and recovered draft | Complete authored text and original identities | Seven full native documents exactly equal across the paired applications |

The form gains 185.67 pt, or 70.5%, at a 402 × 874 pt viewport. The keyboard captures use different native input modes; their 330 → 331 pt writing heights are retained as observations in the complete report.

| Largest-text form before | Largest-text form after |
|---|---|
| ![Before](screenshots/largest-form-before.png) | ![After](screenshots/largest-form-after.png) |

## Run the verified app

- [Complete Xcode source](downloads/Afterlight-source.zip)
- [Built arm64 iPhone Simulator app](downloads/Afterlight-simulator.app.zip)
- [Portable source files](Afterlight-source)
- [Exact product patch](product.patch)
- [Native integration and build instructions](https://github.com/susuky/productive-ui/blob/f0d3cfa7eb7f381af3d992d2828a79206158dad0/docs/reviews/v08/native-refinement-40/INTEGRATION.md)

Open Afterlight-source/project/Afterlight.xcodeproj, select the Afterlight scheme and an available iPhone Simulator, and Run. The delivered test used iPhone 16 Pro, iOS 26.5, Xcode 26.6 and macos-26 arm64.

## Complete retained evidence

[The sealed report](https://github.com/susuky/productive-ui/blob/f0d3cfa7eb7f381af3d992d2828a79206158dad0/docs/reviews/v08/native-refinement-40/README.md) includes the unedited native screenshots, all full original values, before/after source, exact active test, initial failure and cancelled attempt, successful jobs and cleanup.

Each successful native journey compares 129 complete record observations, 86 identity observations and six whole-document continuity pairs. Every comparison passes. Seven whole documents with the exact sealed original IDs also match between before and after. The original blank paragraphs are preserved; eight screenshot pairs have identical measured line-top spacing. The native editor and reading renderer remain the tested implementation.

The original independent native review remains **92/100**, daily use Yes and world-class Yes, at [its sealed revision](https://github.com/susuky/productive-ui/blob/f0bac20985dd36b1994e7db45f9a5cafca05e3ea/docs/reviews/v08/native-cold-38/SEALED-VERDICT.md). This implementation has its own paired verification and no newly assigned independent score.

[Before job](https://github.com/susuky/productive-ui/actions/runs/47607570495/job/145949579251): 826.268 seconds, zero failures. [After job](https://github.com/susuky/productive-ui/actions/runs/47609406095/job/145955382581): 1120.557 seconds, zero failures.
