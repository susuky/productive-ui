# Evolution 89 — rendered composition decision

Date: 2026-12-06. The frozen cold-83 verdict remains unchanged.

Both directions were compiled with TypeScript checking and production Vite builds, then rendered with the same complete native 7-note workspace at 1440×960 and 390×844.

## Selected: A — continuous note index

The existing fixed header names the overview. Search, filters and organization share one control band. Full titles and sentence-complete previews form a continuous reading column. The existing fixed document switcher carries the active title and notebook while reading the middle of a long note.

Observed advantages:
- All seven notes fit in the desktop overview at normal size.
- Phone overview begins its first note below one search/control band, with four complete note titles visible before the bottom dock.
- A long English title uses the broad reading column and retains whole words.
- Recent ordering remains intact, supporting return-to-work.

## Rejected: B — notebook sections with cards

This direction groups the same notes by notebook and uses two reading-card columns on desktop, stacked cards on phone. Notebook titles and card boundaries create a materially different composition.

Observed costs:
- The first desktop notebook has one note, leaving the adjacent half empty.
- Notebook headings repeat navigation already present in the sidebar and consume phone height.
- Cards narrow long English titles. The last desktop reference card falls below the initial viewport.
- Grouping replaces the recent-work sequence with a notebook sequence.

B makes notebook ownership prominent, but A better serves continuing an active writing session and reaching real content on short phones.

## Evidence

- `route-a-desktop-overview.png`
- `route-a-phone-overview.png`
- `route-a-desktop-middle.png`
- `route-a-phone-middle.png`
- `route-b-desktop-overview.png`
- `route-b-phone-overview.png`
- `route-b-desktop-middle.png`
- `route-b-phone-middle.png`
- Full measurements: `evidence/v08/kanso-evolution-89/route-{a,b}-normal-observation.json`
- Both source variants retained under the owned artifact directory.

The initial render attempt used an invalid overview query value and timed out at a missing accessible button name. That failed input and output remain in the action log. The completed captures use the product's existing `?view=home` navigation.
