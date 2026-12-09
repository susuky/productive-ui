# Atlas 338 — rendered decisions

## Outcome

Keep the existing visual identity and put the workout’s identity before its primary action. Give enlarged text the width it needs; retain secondary controls in their existing groups. Make the daily entry points explicit: Today resumes the active workout, Workouts opens the list, and Notes opens the note.

## Two rendered alternatives

Both alternatives use the same full original 108-record archive, the same Chrome159 runtime and the same root-growing text helper at 1440×900 and 320×740. The temporary CSS and complete viewport/full-page captures remain available as `candidate-a.css`, `candidate-b.css`, `candidate-comparison.json` and the `candidate-{a,b}-root200-*` images.

| Choice | Rendered result | Decision |
|---|---|---|
| A: title before action; three phone destinations when space is constrained | 1440 title is 871×153.59px at unchanged 64px type. At 320 the original 225px nav becomes 77.41px. The first version still puts the Continue action partly behind nav. | Select the hierarchy, then refine header and navigation spacing. |
| B: action before title; five destinations in a horizontal strip | At 320 the title begins at 464.59px and grows to 300px high. More begins at x339.27px, outside the 320px viewport. | Reject: the workout identity and a required destination are harder to discover. |

The final A refinement uses a compact phone heading grid and 69px enlarged navigation. At root-growing 320, the action ends at 626.59px and navigation starts at 671px. Title font remains 48px; body text remains 30px. The normal body remains 15px. This is a change in allocation and reflow rather than smaller reading type.

## Implementation boundaries

A text-sensitive workspace container query stacks title and action when their available width becomes insufficient. The ordinary wide-screen composition remains intact. The active-session preview becomes one column at constrained text widths, preserving complete movement names and values. Phone navigation uses a single existing group; Health and Food remain in the existing More panel and were operated there.

The direct Notes control already exists on desktop. Its phone display is restored, and the duplicate More-menu Notes entry is removed. Other secondary controls stay in the command bar/menu. There is no new explanatory label or secondary action strip.

Workouts links directly to the existing history view. The active-session memory is retained for Today’s Continue action. This uses established routes and data objects rather than introducing a new navigation state layer.

Progress metadata is more readable at 13px. The previous metric is translated into an actual delta or “Same as previous,” with unit conversion performed through the existing display function. A genuine new workout supplies nonzero negative deltas; unchanged original records supply the equal case.

## Scope added by a native observation

The first unchanged-note Save advanced revision and updatedAt while its complete note remained equal. That concrete observation triggered a three-line save guard in the existing WorkoutForm path. It compares the existing scalar changes with the latest row and reuses the row when none have an effect. This does not alter draft shape, conflicts, archive format, downloads or storage mechanisms. Genuine note saving, ordinary typing/Undo, whole-browser cold offline and both complete empty transfers were then operated against the final implementation.

Source/path facts and all evidence are indexed in `SOURCE-EQUIVALENCE.md`, `EVIDENCE-INDEX.md` and `FIRST-FAILURES.md`. The independent reviewer entry contains setup and original inputs only.
