# MEND: a sixth iteration

[Open the working app](index.html) · [Original brief](TASK.md) · [Design decisions](DECISIONS.md) · [Evidence](evidence/README.md) · [Source patch](source.patch)

This is a **feedback-informed continuation** of the fifth MEND version. The brief targets a repair café coordinator assigning volunteers on a small phone. The shipping Productive UI skill was copied into [the iteration-6 input](../iteration-6/input-skill/) before implementation; [registration.json](../iteration-6/registration.json) records the exact start and file list. There was no target score and no prior reviewer report in the input.

## Assign first, then continue

The ordinary editor now presents the four volunteers immediately after the session times. Selected volunteers' conflicts follow the choices. A coordinator can expand **Find another time** when a schedule change is useful.

A completed overlap save now returns directly to the schedule. If that choice leaves a session unstaffed, its **Assign** control receives focus. The affected row shows the saved result; the existing header Undo remains available. When an overlap filter becomes empty, **Show all sessions** becomes the next focused action.

| At the same initial assignment state | Fifth | Sixth |
|---|---:|---:|
| Fully visible, sampled-reachable volunteer choices, 320 × 568 | 2 of 4 | 4 of 4 |
| Fully visible, sampled-reachable volunteer choices, 390 × 480 | 2 of 4 | 4 of 4 |
| Top of volunteer choices, 390 × 640 | 347.30 px | 235.64 px |
| Complete overlap flow with an explicit choice | 4 activations | 3 activations |

The overlap sequence was replayed through returning to useful work: open the Priya overlap, choose Clothes worth keeping, save, then the fifth version's extra Done action. The sixth version closes after its confirmed write and focuses **Assign Toasters & kettles**.

| Fifth: 320 × 568 | Sixth: 320 × 568 |
|---|---|
| ![Fifth assignment editor](evidence/before-narrow-assignment.png) | ![Sixth assignment editor](evidence/after-narrow-assignment.png) |

The measurement uses the shipping workspace meter with `#volunteer-options`, `.vol-option`, and `.vol-option strong` at device scale 1 and the same entered-work fixture. Counts combine clipped geometry and the meter's 5 × 5 sampled pointer reachability. Screenshots were inspected for actual painted coverage. [Baseline](evidence/baseline.json) and [verification](evidence/verification.json) retain the results.

## Correct unfinished states

A missing time, an end before its start, or a time outside 08:00–20:00 now identifies the relevant field. Volunteer availability and rescheduling suggestions resume when the interval is valid. The fifth version displayed Available for all four people with blank or reversed times.

Selected volunteers remain selected while the times are corrected. An empty selection remains a valid unstaffed session, with no speculative rescheduling suggestion.

## Preserved work

The six entered sessions and the existing undo history are unchanged in [entered-work.json](entered-work.json). This includes Elliot's assignment and the oak-stool handover note. The schedule, volunteer filter, notes, direct note editing, paired overlap comparison, CSV, shareable HTML, printing, local saving, and offline file use remain operable.

The new save and return behavior was exercised with real controls. The verification covers:

- Four viewport sizes: 1440 × 900, 390 × 640, 320 × 568, and 390 × 480.
- Assignment save, immediate reload, Undo, and exhaustion of the pre-existing history.
- Missing, reversed, and out-of-hours times; an empty selection; explicit rescheduling.
- Filtered overlap work, retained open notes, consecutive resolution, and the final empty state.
- Actual storage-write failures for assignment, overlap, Undo, and notes; retained input and successful retry.
- Notes closed and reopened with a draft, keyboard Escape and focus return, a 97-character title, and a synthetic composition-Enter check.
- Real six-session [CSV](evidence/mend-saturday-rota.csv) and [HTML](evidence/mend-saturday-rota.html) downloads, print invocation, and file-URL save/reload/Undo.

The 12 rendered audits of default, assignment, and overlap views produced no findings. The browser reported no page errors. [Verification](evidence/verification.json) combines the complete run with focused follow-ups and keeps each run's timestamps. Probe corrections are recorded alongside the original attempts.

## Composition and remaining costs

The serif repair titles, warm paper surface, dark green selected overlap ticket, and amber conflict language carry forward. A compact two-column volunteer arrangement was compared with a single-column roster using identical content and controls. At 390 × 640 the roster required 231 px for the four choices; the chosen arrangement used 136 px. Both completed the assignment.

The narrow editor still needs body scrolling to reach optional rescheduling or session details. A long title on a 390 × 480 viewport also requires scrolling the lower volunteer choices; Save and Close remain reachable. Busy volunteers can still be assigned deliberately, and the schedule continues to expose their overlap. These costs are retained explicitly in the working result.

## Replay

From the repository root, with Python Playwright installed:

```sh
python3 docs/studies/repair-cafe/sixth/evidence/verify.py
```

The script starts a bounded local server in its own process, seeds an isolated browser context from entered-work, operates actual controls, and closes its server and browser. Pass a named check such as `undo-history-focus` for a focused replay. Exact build and probe times are in [run.json](run.json).
