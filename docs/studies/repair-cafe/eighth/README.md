# MEND: eighth refinement

[Use MEND](index.html) · [Task](TASK.md) · [Matched observations](evidence/matched-results.json) · [Focused workflow replay](evidence/verification-followup.json) · [Source changes](source.patch)

[Cold review 8](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-8/criterion-ledger.md) preferred the seventh version and scored its operated six-session workflow 90/100. Its remaining deductions identify phone recognition, saved-status placement, secondary schedule type and volunteer visibility at 390 × 400. This direct refinement addresses those observations in the existing header, schedule and editor.

| Same entered work and viewport | Seventh | Eighth |
|---|---:|---:|
| Product wordmark visible on phone | No | Yes |
| Lasting save status in the phone header | No | Yes |
| End-time type on phone | 12 px | 14 px |
| Workbench type on phone | 13 px | 14 px |
| Complete initial volunteer choices, 390 × 400 | 2/4 | 4/4 |
| Editor body height, 390 × 400 | 234.41 px | 260 px |
| Desktop brand and save-status rectangles | Recorded | Unchanged |

The phone wordmark takes the previous small emblem's place. Saved and Not saved use the existing live status, with the full message retained in the accessible content. The compact-height editor removes the redundant section kicker and reduces spacing while retaining the session title, close action, 44 px time suggestion and footer actions.

| Seventh · 320 × 568 | Eighth · 320 × 568 |
|---|---|
| ![Previous phone schedule](evidence/before/entry-320x568.png) | ![Phone schedule with name and save status](evidence/after/entry-320x568.png) |

| Seventh editor · 390 × 400 | Eighth editor · 390 × 400 |
|---|---|
| ![Second volunteer row partly under the footer](evidence/before/assignment-390x400.png) | ![All four volunteer choices above the footer](evidence/after/assignment-390x400.png) |

## Actual verification

Eight matched version/viewport groups operate duration-preserving moves, reload and Undo, invalid-time focus and exact saved-state retention, full-note keyboard editing and note reload/Undo. They use the same six sessions and existing history at 1440 × 900, 390 × 640, 320 × 568 and 390 × 400.

Five additional focused groups pass: assignment failure/retry; overlap and Undo failure/retry; handover draft reopening/retry; keyboard and long-content handling; actual CSV/HTML exports and print. All complete without a page error. The compact save status updates along the existing save-success and save-failure paths.

The 320 px doubled-text probe remains within the viewport and keeps time and title separate. Its first session begins at 354 px rather than 318 px because the visible wordmark and larger secondary text use more space at enlargement. The normal phone header retains its height; no permanent status row is added.

## Provenance and reproduction

The root builder has existing implementation and review context. [Registration and captured shipping skill](../iteration-8/registration.json) precede source changes. [Run record](run.json) records actual elapsed wall time, including coordination. The original ordinary generations and independent seventh-version verdict remain unchanged.

Run `python3 docs/studies/repair-cafe/eighth/evidence/matched.py` while the docs server is available at localhost:5840. Run `python3 docs/studies/repair-cafe/eighth/evidence/verify.py assignment-failure-retry overlap-and-undo-failure-retry handover-failure-reopen-retry keyboard-and-long-content real-exports-and-print` for the focused completion checks; it starts and closes a bounded server.

The independent score belongs to seventh/A. Eighth has separate implementation and author-run evidence pending its next review.
