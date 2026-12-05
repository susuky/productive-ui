# Independent cold review 14 — first verdict

Frozen before Phase 2: 2026-12-05 03:55:22 UTC.

## Decision

I would actually use all three R4 applications for their stated small local task. A is the most convincing personal product; C has the most useful domain-specific interaction; B is the quickest to learn. None receives my unqualified world-class verdict: A has visible long-title/metadata/import-finish friction, B under-emphasizes attention hierarchy, and C invokes print twice from one user click.

| Independently operated result | Score /100 | Would I choose it? | World-class in operated scope? |
|---|---:|---|---|
| A — 回甘, R4 | 94 | Yes, for personal bean/brew notes | No; very strong, with remaining layout/finish refinements |
| B — Release queue, R4 | 90 | Yes, for this bounded queue | No; attention hierarchy and small operational type are less resolved |
| C — MEND, R4 | 92 | Yes, for a small day's rota | No; duplicate print is a concrete finish defect |
| Homepage — separate score | 86 | Yes, to inspect examples and try installation | No; mobile purpose and text-resize failure remain |

The ten fixed criteria and consequences/repairs for every sub-full score are in criterion-ledger.json. High task-completion scores do not automatically award the world-class label. No earlier score or score target was supplied.

## Actual operations

### A — 回甘

Entered “雪線莊園・肯亞 SL28 冬季批次”, origin “肯亞・涅里”, roaster “橋邊烘焙”, a substantial personal tasting paragraph, custom flavor 紅醋栗, five stars, favorite, and a 16g/256g/92°C/2:35 recipe with K-Ultra 6.4 circles and timed pours. Empty save produced native required-field validation. “先放著”, reload and “繼續記錄” retained the exact text. Save, roaster search, rebrew recipe-copy, discard, archive and Undo worked.

Downloaded and read aftertaste-2026-12-05.json. Imported it into a separate fresh context; seven notes including my own survived reload. Malformed JSON produced a useful error while keeping the notes. The initial import observation was too early; the waited correction is retained alongside it. The open data menu partly covers the successful mobile import status.

The title visibly breaks between 肯 and 亞 on desktop while the dripper retains a large right-hand allocation. Small secondary metadata makes exact brewing context less prominent than the very large title. These are polish changes I would make before calling the result world class.

### B — Release queue

Used Blocked, slash-to-search, “Billing”, reassigned REL-107 to Mina, reloaded, opened detail, archived, Undo, archived again, reloaded, and restored from Archived. Changed the owner to Nora on a short phone view and reloaded. An empty search recovered with Clear filters.

Downloaded/read B-filtered-releases.csv: one Billing release, Mina, blocked, with notes. The explicitly labeled original-format choice downloaded all eight releases in five columns, B-original-releases.csv. The ordinary UI offers Nora/Alex/Mina choices and has no new-owner/title/note-entry field; no records were injected into app storage.

The initial blocked work is interleaved in ID order with relatively quiet amber cues. Single-result detail occupies a broad split layout for little content. Export success wraps into a taller phone header with a detached dismiss cross. These are real visual/flow costs rather than failed task completion.

### C — MEND

Entered “Morning kettle diagnostics · Mei’s community table”, “Workbench 1 · window side”, and a full handover paragraph naming coordinator Mei Chen, Mr. Lewis's blue kettle, a 13 A fuse, stored screws and Sam's wiring photo. Invalid end-before-start was rejected. Close/reload changed Edit to Resume; the exact title, station and notes returned.

Replaced overlapping Priya with available Elliot. Made Bikes unstaffed, used Assign, Undo, and restored coverage. Used the direct Elliot conflict dialog to keep him on Chairs while Priya covered Lamps. Reload retained my work. Long handover text collapses to Notes and expands inline.

Downloaded the real HTML and CSV; both contain the complete handover and current assignments. Opened the downloaded HTML in Chromium and visually inspected it. Clicked Print schedule, inspected print media and generated C-browser-print.pdf. One click called window.print twice; an independent no-op counter repeated the result of 2. No product code changed.

The direct conflict dialog is particularly good: it shows both sessions, their time ranges and resulting remaining volunteer, and makes the correction a local decision.

### Homepage

Desktop first, then 390×640, 320×568 and 390×400. Copied the exact shown installation command:

`npx skills add "susuky/productive-ui#skill" --skill productive-ui`

Operated all hero tabs; opened Margin, searched Mara, saved the book and confirmed the reading list after reload; opened Afterimage. Used the Before/After demonstration, entered a substantial reply to Maya, then archive and Undo. These are local demo actions.

The first desktop screen is compelling: clear headline, strong product imagery and working install copy. Normal mobile retains the visuals and command but hides the sentence identifying the offer as one skill. True doubled text grows the document to 547px in a 390px viewport and cuts navigation, headline and tabs.

The 03:47 UTC home linked MEND to refinement-3 and Release queue to the converged arena candidate. Publishing changed the routes during review. A cache-busted 03:52 navigation showed apps/mend/ and apps/release-queue/. Earlier observations and selector failures remain recorded. Arena/Evidence destination contents are reserved for Phase 2 to preserve this freeze.

## Viewports and enlargement

1440×900 desktop; 390×640 and 320×568 phones; 390×400 short phone. Actual text enlargement used a snapshot of every element's original computed font size, followed by absolute 2x pixel sizes. All original sizes were collected before mutations, avoiding cumulative ancestor/descendant multiplication. No whole-page zoom was used for this test; reload clears the temporary browser styling.

Computed examples: A button 14→28 and heading 26→52; B heading 21→42 and tab 13→26; C visible date 27→54 and session 20→40; homepage heading 58→116 and tab 12→24. A/B/C stay at viewport width; homepage grows to 547px. Short A/C dialogs keep Save reachable.

C-phone-text200.jpg retained a previous scroll position. C-phone-text200-top.jpg repeats from scrollY=0 and shows correct reflow; no fixed-header overlap defect is alleged from the earlier screenshot.

## Independent primary references

- Filtru: https://filtru.coffee/ and https://filtru.coffee/images/graph.png. Inspected its official taste-review image and public site; did not operate the iOS app. The compact taste diagram and resulting adjustment are a useful reference for making the next brew actionable.
- Linear: https://linear.app/docs/creating-issues and https://linear.app/. Inspected official issue-creation imagery and the settled public homepage; no signed-in workflow operated. Visual hierarchy and compact action grouping are the reference.
- Sling: https://support.getsling.com/en/articles/2686633-roster. Read the official roster explanation and inspected embedded roster images; no signed-in workspace operated. It provides a relevant daily staffing-scan reference.

The app judgments come from my actual A/B/C operations. Reference screenshots support visual comparisons only; I have not tested behavioral parity with those products.

## Provenance and corrections

Only persistent captured worker: 1eee6d693a054fe1afd7f8d3041124b3, task 1214cc40ec59459d9398ea927fad13c1. Fresh contexts for A, B, C, homepage and references. Saved work remains in live contexts for Phase 2 observations.

Before this freeze I had not read the skill, implementation reports, original run records, controlled benchmark protocol/results or other reviewer folders. All three app observations preceded the external references.

Failures in action-events.json include my selector mistakes: “Blocked 3” versus “Blocked3”; generic Edit despite a specific accessible name; old status in an archived label; trying Archive after Undo closed detail; guessing the export label; Edit after the action became Resume; and root-relative href matching where actual markup used relative hrefs. These are probe failures, not product bugs. Early transition screenshots and premature import observations have named corrected versions. A large initial freeze write was rejected by input-length validation; the files were then created via write_file before Phase 2.

Evidence is solely in docs/reviews/v08/ordinary-final-cold-14/. Products and earlier evidence remain untouched.
