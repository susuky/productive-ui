# Product decisions

## Working context

- **Task:** a coordinator assigns a person, saves, then continues through the repair café schedule on a small phone.
- **Strengths retained:** serif session titles on warm paper; a quiet aligned schedule; deep green selected comparison tickets; amber conflicts; direct notes; real local persistence and Undo.
- **Direction:** times establish the interval, people become the first decision, conflicts follow that decision, and optional time changes require an explicit expansion.
- **Rejected route:** a single-column roster. Both alternatives completed the same assignment at 390 × 640, but the roster occupied 231 px against the compact arrangement's 136 px. The compact arrangement provides more room for the same people on short phones.
- **Observed outcome:** all four choices fit and receive sampled pointer hits at 320 × 568 and 390 × 480; the prior version showed two fully. A successful overlap save returns to the schedule without Done, and focuses a newly unstaffed session's Assign action when appropriate.
- **Next opportunity:** support repeated assignments while keeping the person's time commitments visible, if another real task exposes a need beyond the existing focused overlap comparison.

## Baseline observations

The actual fifth version, with entered-work, put a specific move suggestion ahead of the volunteer choices. At 320 × 568 its lower two choices were clipped by the fixed action footer. The same occurred at 390 × 480. Its invalid and incomplete time states removed the conflict panel but labeled all four volunteers Available.

Saving a focused overlap kept the comparison open with disabled choices and a Done button. The coordinator had to acknowledge success before reaching the schedule. The editor's local Undo duplicated the existing global history control.

## Chosen behavior

Availability is derived only from a complete valid interval. The editable times name their own problem and retain all selections. The candidate preserves deliberate overlapping assignments; actual conflicts remain visible in the list and the focused comparison.

The save boundary remains the existing synchronous localStorage write. Failed writes restore the previous sessions/history and retain the dialog input. Successful overlap saves close, reveal the actual assignment result, and keep Undo in the existing header. The saved row treatment is shared by assignment and note changes.

Focus follows work: ordinary save returns to its session; an overlap save can expose an unstaffed session; a completed overlap filter focuses Show all sessions; exhausting Undo focuses the session restored by that undo.

## Alternatives

[Compact choices](explorations/compact.html) and [single-column roster](explorations/roster.html) use the same real fixture and controls. Their rendered comparison is in [composition-probe.json](evidence/composition-probe.json), [compact screenshot](evidence/option-compact.png), and [roster screenshot](evidence/option-roster.png).

The existing visual grammar earned preservation in the rendered default and active views. This is a focused continuation of a finished product, with a changed action order and return loop.

## Accepted costs

Optional scheduling and details may require scrolling at short heights. Long titles consume more header height; the lower choices scroll while Save and Close remain accessible. Availability shows busy intervals, while the specific conflicting session remains in the contextual panel or focused overlap comparison. The static app retains its existing single-device storage and history model.
