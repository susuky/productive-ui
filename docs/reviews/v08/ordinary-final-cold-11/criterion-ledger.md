# Criterion ledger — ordinary-final-cold-11

First verdict frozen: 2026-12-05T00:18:42.329Z

This ledger reproduces the original interface-only awards and deductions. The later baseline and documentation review does not alter them. Full observations are in [first-verdict.md](first-verdict.md); later interpretation is in [final-review.md](final-review.md).

## Weights and result

| Criterion | Maximum | A | B | C |
|---|---:|---:|---:|---:|
| Visual craft | 25 | 22 | 23 | 24 |
| Information architecture and task clarity | 15 | 14 | 14 | 14 |
| Workflow outcome | 25 | 25 | 18 | 25 |
| State continuity and recovery | 15 | 15 | 14 | 12 |
| Responsive and actual enlarged text | 15 | 10 | 15 | 12 |
| Keyboard operation | 5 | 5 | 5 | 5 |
| **Total** | **100** | **91** | **89** | **92** |

Visual craft and workflow have separate columns. The total expresses this defined small-product scope; the specific acceptance decision also uses the actual failed result. No target score was supplied.

### A — 91/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 22/25 | −2: many useful metadata and sorting/filter labels are 12px and visually slight, despite generous desktop space. −1: at 320px the coffee illustration leaves the entered long bean title with a single final character on a third line (A-08). |
| Information architecture | 14/15 | −1: in the personal-data state, the heading count “02”, All “2”, and footer “2 cups” repeat the same count (A-15). |
| Workflow outcome | 25/25 | No deduction for the requested loop; all requested outcomes completed with the user's own entered data. |
| State continuity and recovery | 15/15 | Draft, saved values, favorite, repeat recipe, archive/undo, export and import were retained as expected. |
| Responsive and enlarged text | 10/15 | −5: at 390×664 with actual text font sizes doubled and page scale 1, the new-note button falls into and overlaps the notification row; its text is visibly crossed by notification text (A-16-200pct-text-viewport). |
| Keyboard | 5/5 | Radio rating selected with Space; Tab after Save returns to Close in the dialog; Escape closes and retains unfinished work. |


### B — 89/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 23/25 | −2: service, ID, status and metadata are visually small and subdued in the expansive desktop table. Main release titles remain clear. |
| Information architecture | 14/15 | −1: Export CSV gives no scope indication; with three blocked releases visible, the file contains all eight releases (B-export.csv). |
| Workflow outcome | 18/25 | −6: after changing REL-106 in details to Nora and returning to the queue, the visible owner is Nora but exported CSV says Mina, with only “Exported 8 releases.” No pending-change warning appears (B-15, B-pending-export.csv). −1: the CSV omits the release notes present in the product. |
| State continuity and recovery | 14/15 | −1: a pending detail assignment has no visible pending marker in the closed queue; returning to its details is needed to discover Unsaved changes (B-03/B-05/B-15). |
| Responsive and enlarged text | 15/15 | No material overlap or horizontal overflow found at the required viewports or text scale. Enlarged filters reflow into two rows. |
| Keyboard | 5/5 | Native owner select changed with ArrowDown/Enter; slash focused search; actions and detail navigation were operable. |


### C — 92/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 24/25 | −1: in the compact editor, four repeated busy/available card descriptions compete with the time fields; the two-column cards become tall under enlarged type. |
| Information architecture | 14/15 | −1: the editor's accessible dialog name is “Edit session name” although its primary controls edit times and volunteers as well; the session's actual title is not the dialog name (C-02/C-05 accessibility snapshots). |
| Workflow outcome | 25/25 | The requested session edit, cross-session cover, save/reload/undo, preserved notes and completed exports all worked. |
| State continuity and recovery | 12/15 | −3: after leaving an unfinished title/notes edit, the main schedule says “All changes saved” and provides no visible draft/resume marker. Reopening the right session restores the draft, but the schedule itself does not reveal it (C-04/C-05). |
| Responsive and enlarged text | 12/15 | −3: time inputs at 390px with 32px text retain about 149px width, causing AM/PM text and native clock affordance to collide/truncate (C-18-200pct-complete-modal-viewport). |
| Keyboard | 5/5 | Native modal dialog remained modal; tab went through the browser boundary back to dialog controls rather than underlying schedule controls. ArrowDown changed the conflict radio; Escape kept the editor draft. |


## Consequence of the largest deductions

A: the repeated creation action covers the notice and its Undo affordance at enlarged text. B: a person can hand a colleague a CSV containing an owner different from the queue they just inspected. C: a returning organiser can believe all work is committed while a session still holds an unfinished edit.
