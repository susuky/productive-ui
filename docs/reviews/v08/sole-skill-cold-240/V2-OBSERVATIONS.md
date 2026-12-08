# V2 observed result and V3 semantic correction

Status: product scoring remains unsealed; competitor sources remain unread.

V2 is frozen at `.artifacts/sole-skill-cold-240/v2/`. Its original screenshots, full reports and ordinary UI exports are at `evidence/v08/sole-skill-cold-240/v2-run1/`; native keyboard supplement is at `v2-supplement/`.

## Observed V2 result

The original runner reports 15 passed scenarios and no page errors. This time the enlarged-text scenario asserts actual reachability, clicks and saves, then reads the UI export to verify the note. In both 390 × 480 modes, the name field, native select and submit button reach 100% of their sampled pointer area after ordinary scrolling; the original measured fonts double and native control appearances remain unchanged.

The strict supplemental native typing test now records:
- before: `雷射水平儀`
- typed: `雷射水平儀 calibrated indoors`
- one Undo: `雷射水平儀`
- one Redo: `雷射水平儀 calibrated indoors`

Focus returns after two settled animation frames to the actual T06 BUTTON, not a containing BODY assertion.

The reviewer inspected the first desktop, first phone and both enlarged-text native screenshots. The V2 desktop fits all eight seeded records; the phone fits five complete records. Actions are now adjacent to the record, and ordinary lending entry takes one click instead of selecting a record and then opening its form. Direct phone handoff preselects 王思瑜, saves the new loan and leaves 何承翰 next.

The two original backup exports are byte-identical across export, genuine UI empty/reset/reload, and UI restore. The next edit saves and reloads while other unfinished drafts remain.

## Remaining actual axe finding

Both first-render axe runs have one serious rule violation, `label-content-name-mismatch`, affecting all eight row buttons. An explicit aria-label names only the tool and replaces the row's holder/location/status content. The package's own audit reports zero findings here. Axe incomplete entries for arrow/search glyph contrast and cancellation × labels remain manual review items; they are not counted as passed checks.

## V3 change and verification boundary

V3 removes exactly the row aria-label override so the native button content supplies its full name. The service worker cache name changes to isolate the version. HTML, CSS, state transitions and data structures are unchanged from V2. V1 and V2 artifacts remain untouched.

Targeted final verification will capture the same original fixture at desktop/phone sizes, run the package audit and independent axe, operate the visible skip link by keyboard, inspect the actual accessible row name, verify normal UI export equals the original tool values, and open the direct phone handoff. The 15-step data journey and native Undo/Redo evidence belong to V2; final targeted semantics evidence belongs to V3.

No product score has been chosen to match a desired adoption result.
