# Atlas 396 — composition decision

The complete 365-record / 6-media / 12-draft workspace was restored through the normal UI in both baseline and candidate accounts. The input is `.artifacts/atlas-cold-393/native/final-recipient-b.atlas`. No original media library was duplicated.

## Selected composition A

The active workout remains the leading object. On a phone, exercise details start collapsed, with their existing disclosure directly beside the primary action. Explicit open/closed choices survive viewport changes. The desktop keeps the full exercise sheet.

With the identical complete workspace, the first Today’s log heading moved from y=663.5 to y=355.5 at 390 CSS px, and from y=680.5 to y=355.5 at 320 CSS px in the first candidate. These are actual rendered coordinates, with 900 CSS px viewport height, before the later removal of an inapplicable warm-up hint.

The all-recorded session opens through “Review workout”; sets, session status, and completion remain explicit actions in the workout.

## Composition B, rendered and rejected

A real CSS study placed the day log at the leading desktop column and the current workout beside it. All original content and actions were retained. At 1440px, the log moved to y=96, while the narrower current-workout sheet grew from 352.0625px to 653.5px high.

B favors retrospective reading. A better fits the brief’s primary visit: return to the current workout between sets. A also preserves the existing reading order and custom overview layout behavior. B was rendered from the same app and full data; it was removed after screenshots. It was not shipped as a hidden second product.

## Notes action row

At 320px and normal text size, the retained-draft action area fell from 113px to 61px; Save and Settings share a row. At 32px root text, the full draft status and actions remained visible, with 584.8125px of writing height.

Native Chromium 200% zoom was separately exercised: DPR changed from 1 to 2 and 320×900 became a 160×450 CSS viewport. The initial three-column layout split Save into fragments. The original failure screenshot and action log are retained; a narrow-viewport arrangement was then implemented for verification.

## Evidence

- `evidence/v08/actual-refinement-396/before-today-1440.jpg`
- `evidence/v08/actual-refinement-396/before-today-390.jpg`
- `evidence/v08/actual-refinement-396/before-today-320.jpg`
- `evidence/v08/actual-refinement-396/after-a-today-1440.jpg`
- `evidence/v08/actual-refinement-396/after-a-today-390.jpg`
- `evidence/v08/actual-refinement-396/after-a-today-320.jpg`
- `evidence/v08/actual-refinement-396/study-b-today-1440.jpg`
- `evidence/v08/actual-refinement-396/before-notes-320.jpg`
- `evidence/v08/actual-refinement-396/after-notes-320-text-16.jpg`
- `evidence/v08/actual-refinement-396/after-notes-320-text-32.jpg`
- `evidence/v08/actual-refinement-396/after-notes-native-200-first.jpg`

This document records implementation choices and measurements. The independent product verdict is a separate review.
