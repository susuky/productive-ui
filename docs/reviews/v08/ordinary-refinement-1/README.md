# Ordinary products — feedback-informed refinement 1

These changes follow the independently frozen [ordinary-current-cold-10](../ordinary-current-cold-10/review.md) and [polish-cold-10](../polish-cold-10/review.md) observations. The original ordinary-request apps, prompts, input snapshots and grades remain unchanged.

## Operate the results

| Product | Original delivered app | Current refinement |
|---|---|---|
| 回甘 coffee notes | [Original](../../../studies/current-input/new-product/app/) | [Use current](../../../studies/current-input/new-product/refinement-1/app/) |
| Release queue | [Original](../../../studies/current-input/existing-product/app/) | [Use current](../../../studies/current-input/existing-product/refinement-1/app/) |
| MEND | [Original](../../../studies/current-input/continuation/app/) | [Use current](../../../studies/current-input/continuation/refinement-1/app/) |

The coordinator implemented these observed fixes. This work has its own source and evidence, separate from the three initial fresh builder runs and the original 33 benchmark attempts.

## Matched outcomes

| Same task / viewport | Before | After |
|---|---|---|
| Coffee: empty favorites search, clear filters | Two clear actions; stays in favorites with three rows | One clear action; six rows in All, empty query |
| Coffee: remove examples after creating a personal note | Action inside data menu | Action beside the existing list heading; personal note survives removal and reload |
| Coffee: 390×400 form body | 220 px | 264 px; Save remains 44 px and visible |
| Coffee: recipe statistics start, 390×664 | y550.39 | y515.41 |
| Coffee: 320 px, doubled text | 374 px document width | 320 px after header wrapping; no overflowing element |
| Queue: 390 px, doubled text | 545 px document; offscreen filters and clipped header | 390 px document; all four filters and header actions fit |
| Queue: 320 px, doubled text | 495 px document | 320 px document |
| Queue: complete records at ordinary size | 8 desktop; 5 at 390×664; 4 at 320×568 | Same 8 / 5 / 4 |
| Queue: archive feedback | Separate workspace row | Existing header, with Undo and dismissal |
| MEND: last of six desktop sessions, 1440×900 | Bottom y1015.34 | Bottom y877.34 |
| MEND: close full-session edit and return/reload | New notes lost on close | Title, notes, times and volunteers retained as drafts |
| MEND: title editing | Field inside details | Visible pencil action in the title; long title field still moves into scrolling content |
| MEND: replacement selection | Specialization only after choosing | Name and specialization in the native choices |
| MEND: short overlap decision | Selected session can scroll away | The existing fixed context line retains the kept session and its time |

Text stress doubles the initially computed font size of each rendered element. It is a text-only stress test, separately recorded from page zoom.

## Actual behavior

The queue's inline assignment survives reload. A pending detail assignment survives navigation/reload while stored/exported data retains the last saved value; explicit Save writes the new owner. Archive, Undo and actual CSV download work. The unchanged shared queue evaluator passes **11/11**, with zero application errors: [raw result](../../../arena/runs/queue-v08-current-input-refinement-1.json).

MEND preserves all six sessions and the previous history through one saved edit and one Undo. Its overlap task keeps Priya on the clothing session and assigns available cover to the toaster session, then saves/reloads and restores the exact previous sessions/history with one Undo. An actual storage-write failure keeps title, note, time and volunteer edits; close, reload and retry retain the draft and complete the intended write. A long draft title retains the existing scrolling-body behavior.

The coffee removal replay creates a personal cup, removes all examples through the visible confirmation and reloads; the personal note remains. The short form's save remains reachable.

## Evidence and retained probes

- [First matched A/B replay](observations.json), [script](verify-ab.mjs).
- [Matched MEND replay and corrected coffee header](observations-c.json), [script](verify-c.mjs).
- [Affected-state audits and write-failure/long-title regression](final-checks.json), [script](final-checks.mjs).
- [Matched image index](pairs.json).
- [Actual queue CSV](queue-after-export.csv).
- Per-product source patches and registrations live with each refinement.

The first A/B replay showed that enlarged coffee text still made a 320 px page 374 px wide. That failed observation and screenshot remain; the later header-wrap observation records 320 px and no overflowing element. The first audit found the narrow coffee date input lacked an accessible name after its visible label was hidden. The input now has its explicit date label; the [targeted final observation](targeted-final.json) records that result.

MEND's compact Saved label is painted by its existing 12 px pseudo-element while its full announcement text has font-size zero. The two automated small-text findings name that hidden full text; the visible Saved label was inspected in the actual phone captures. Queue selected states produce six painted-background cases for manual inspection; selected text and owner controls remain legible in the rendered views. These audit observations are retained, not rewritten as zero findings.

Replays use fresh isolated browser contexts, matching fictional content, state and viewports, and the existing server on 5840. No production user data is used. New review results remain in their own directories.
