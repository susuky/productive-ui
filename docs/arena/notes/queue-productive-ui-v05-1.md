# Release queue — implementation notes

Started: 2026-12-04T02:54:16Z
Ended: 2026-12-04T03:03:04Z

## Working brief

An engineer revisits the release queue throughout the day → find a blocked deployment → inspect its note, assign a colleague, save, and return to the same useful queue → desktop 1440 × 900 and phone 390 × 640 → preserve all eight original records, search, status filters, archive/undo, CSV, keyboard access, offline use, and persisted edits.

## Baseline actually exercised

- Opened the supplied interface in headless Google Chrome through installed Playwright before editing it.
- Filtered Blocked, selected REL-107 Billing worker retry, inspected its deployment note, assigned Mina, and pressed Save changes.
- Reload showed Alex again. The original Save handler only updated memory.
- Archived REL-107 and pressed Undo. Its blocked status became ready.
- Captured before-desktop.png and before-mobile.png at the requested viewports.
- The default desktop showed 5 of 8 complete records; phone showed 2 of 8. The mobile detail sat below the limited-height list.
- The read-only interface audit reported low-contrast secondary text.

## Visual direction and decisions

Chosen direction: a release ledger with a navy masthead, aligned owner/status columns, quiet white surfaces, a blue selected row, amber Blocked states and green Ready states. Monospaced release IDs distinguish reference information from titles. Search and status filters share the existing toolbar. The detail remains beside the queue on desktop; phone opens a single detail pane with a Queue return action.

Compared with an exception board that splits the same records into Blocked and Ready columns beneath a wide selected-release editor. The private composition is in direction-board.html and direction-board.png. The ledger preserves the original release order, aligns comparison values, keeps editing near the selected row, and adapts directly to a phone list/detail flow.

Kept the existing static HTML and browser APIs. All final assets, styles and JavaScript are in index.html. No external dependencies or service calls were introduced.

## Actual changes

- Removed the repeated introductory heading and explanatory banner.
- Increased release title text from 14px to 15px and corrected muted-text contrast.
- Added immediate visible status filters with record counts.
- Preserved title, service, owner, ID, status and notes. The phone list also shows the owner.
- Persisted owner changes only after localStorage.setItem succeeds.
- Kept owner drafts when selecting another record. Failed writes preserve the draft and offer Retry save.
- Archive remembers the original status; Restore and Undo recover the correct status and owner.
- Preserved search, selected status filter, selection and queue scroll while opening detail, returning, and reloading within the browser session.
- Added native browser Back support for the phone detail route, focus return, and the visible / search shortcut.
- Retained CSV export of all eight records, with CSV quoting and current saved values.
- Aligned table headings to the record columns including the reserved scrollbar gutter.

## Browser actions exercised

verification.json and verify.mjs contain the actual assertions and run output.

1. Blocked → REL-107 → inspect note → Owner Mina → Save → search Billing → reload; owner, query, filter and selection persisted.
2. Archive → empty filtered queue → Undo → reload; exact blocked status and Mina owner persisted.
3. Archive → Archived filter → Restore → Blocked; previous blocked status returned.
4. Edit owner → select a different release → return; unsaved draft survived.
5. Inject an actual throwing localStorage write → Save; Not saved appeared, saved row retained its previous owner, draft remained. Restore storage → Retry save → reload; edit persisted.
6. Search with zero results → Clear search → Ready and Blocked filters; correct records returned.
7. Export CSV → download and read file; header plus all eight records and saved values were present.
8. Keyboard / → search focus; Enter → release selection; native owner selection → Tab → Enter Save; saved state confirmed.
9. At 390 × 640, open blocked detail → assign → save → Queue; query and filter retained. Reload and browser Back also passed.
10. Scroll the phone list → open release → Queue; exact scroll position retained.
11. At 390 × 480, change owner and save by scrolling; no horizontal page overflow.

There were zero browser JavaScript errors. The final interface audit found zero findings in default desktop, blocked desktop, failed-save, phone list, and phone detail states. Final paint audit also reported zero findings. node --check passed for the extracted final script.

## Matched geometry

Same original data, selected REL-108, all-active filter, empty search, top scroll, devicePixelRatio 1. measureWorkspace selectors: workspace #workspace; records .record; text .record strong.

| Viewport | Measure | Before | After |
| --- | --- | ---: | ---: |
| 1440 × 900 | Complete visible records | 5 / 8 | 8 / 8 |
| 1440 × 900 | Visible workspace height | 516px | 710px |
| 1440 × 900 | Geometric workspace height share | 57.33% | 78.89% |
| 1440 × 900 | Geometric area share | 55.74% | 75.82% |
| 390 × 640 | Complete visible records | 2 / 8 | 5 / 8 |
| 390 × 640 | Visible workspace height | 247.5px | 464px |
| 390 × 640 | Geometric workspace height share | 38.67% | 72.5% |

All 25 sampled workspace points were reachable in each matched measurement. These are clipped-geometry and sampled hit-test measurements. Screenshots were visually inspected separately.

## Finish

Task success: pass. Visual finish: pass at the required desktop and phone sizes.

Final candidate: .artifacts/forward-v05/queue/index.html
Original TASK.md retained.
Private screenshots, alternate composition, scripts and measurements remain only in .artifacts/forward-v05/queue-work/.
No git commit or push.

## Independent evaluation

The first external run passed 10/11 under evaluator v1.2. Its failed-save message check omitted the visible “Not saved” status and did not inspect the explanatory alert. The [original evaluator output](../adjudications/queue-productive-ui-v05-v12.json) is preserved. The evaluator now accepts that wording and both status/alert roles. The candidate received no code changes between these evaluations. Status filter adapters operate either the original select or the candidate's visible pressed buttons.

## Published matched evidence

| State | Before | After |
|---|---|---|
| Desktop, 1440 × 900 | [Initial queue](../images/queue-v05-before-desktop.png) | [Refined queue](../images/queue-v05-after-desktop.png) |
| Phone, 390 × 640 | [Initial queue](../images/queue-v05-before-mobile.png) | [Refined queue](../images/queue-v05-after-mobile.png) |

[Baseline measurements](queue-v05-baseline.json) · [Builder browser observations and final measurements](queue-v05-verification.json) · [Independent 11/11 report](../runs/queue-productive-ui-v05-1.json) · [Run the candidate](../candidates/queue-productive-ui-v05-1/)

The native-select adapter also passed all 11 checks against the unchanged earlier development candidate. The v0.5 result is a fresh-context development validation with 528 seconds elapsed and no imposed generation cap; original pilot comparisons retain their original budgets and results.
