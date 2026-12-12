# MEND continuation — resolve an overlap with cover

[Open the working app](app/) · [Original baseline](baseline/) · [Matched phone comparison](evidence/matched-phone.png) · [Source patch](evidence/implementation.patch)

## What changed

When retaining a shared volunteer on one session would leave the other session empty, the released session now offers **Available cover**. The coordinator can choose someone who is free for that entire session, see their existing specialty, and save the complete assignment in one operation. Cancel leaves the stored plan untouched. A single Undo restores the original plan and its existing history.

Try the working app: open Priya's overlap on **Toasters & kettles**, keep her on **Clothes worth keeping**, choose Tom or Elliot in **Available cover**, and save.

The supplied six sessions, entered notes and original undo snapshot are preserved. In particular, **Elliot Green** remains assigned to **Chairs, stools & small fixes**, with the entered note: “Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.”

## Why this opportunity

The baseline already has a convincing paper-and-forest-green identity, warm serif session names, aligned time information and a clear two-session overlap comparison. Those are retained.

Operating the baseline exposed an interrupted staffing decision. Choosing the other side of the overlap could leave a session unstaffed; completing cover then required reopening that session in a second editor. When the overlap filter was active, the unstaffed session disappeared from the visible set after the first save.

The improvement finishes that decision inside the existing comparison. It adds no permanent row to the main workspace.

| Same fixture and task | Baseline | Improved |
| --- | --- | --- |
| Editors opened to resolve and cover | 2 | 1 |
| Saves required | 2 | 1 |
| Undo operations to restore the starting plan | 2 | 1 |
| Control operations | 6 | 4 |
| Entered session records retained | 6 | 6 |
| Original historical snapshot retained before Undo | 1 | 1 |

Control operations count selecting a native option as one value change. They are not pointer-click counts or timing measurements. The exact workflow is preserved in the browser scripts and reports.

## Visual decision

Two working alternatives used the same entered-work fixture at 1440 × 900 and 390 × 664:

- **In-card selector:** cover stays inside the session it affects, retaining both complete session cards and a compact footer.
- **Separate cover list:** full specialties are visible before choosing, but the repeated session heading and another section fill the short phone.

Both alternatives completed the assignment successfully. The in-card selector was chosen after inspection at normal size and as thumbnails. The existing dark green kept card remains the visual anchor. See [the alternatives](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/continuation/evidence/alternative-thumbnails.png), [comparison report](evidence/alternatives/comparison.json), and [decision record](DECISIONS.md).

The external craft anchor was When I Work's official [replacement](https://help.wheniwork.com/articles/finding-a-replacement-for-a-shift-computer/) and [reassignment](https://help.wheniwork.com/articles/reassigning-shifts-computer/) screens: shift-scoped availability and a clear selected state. The retained reference screenshots are under `evidence/reference/`.

## Verification completed

The [23-check browser report](evidence/after/verification.json) exercises:

- Original session fields and the complete original history on first load.
- Available and unavailable candidates, no available cover, changing the kept session, and cancellation.
- Saving, reloading, one-step undo, reloading again, and subsequently using the original historical undo.
- Completing overlaps under an active filter, the resulting empty state, return navigation and focus.
- Keyboard-only selection and save; Escape and meaningful focus return.
- Existing note drafts, note saving, time-slot editing, their reloads and Undo.
- CSV, shareable HTML and print data. The exported HTML was also opened from a local file in the [final replay](evidence/after/final-replay.json).
- Real failed writes by injecting a `Storage.setItem` quota exception, retaining the chosen cover, then restoring storage and retrying.
- 1440 × 900, 390 × 664, 320 × 568, 390 × 500 and 740 × 400; active choice continuity after resizing.

The actual completed and restored records are retained separately:

- [Saved result](evidence/after/completed-work.json)
- [Original entered work restored after save, reload, Undo and reload](evidence/after/retained-work.json)
- [Restored browser storage state](evidence/after/retained-browser-state.json)
- [Original handover note visible on the phone](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/continuation/evidence/after/retained-handover-390x664.png)

All new overlap states passed the supplied interface audit without findings. The mobile audit also exposed the existing short brand-link target and small painted saved label; these were adjusted to a 44 px hit height and 12 px text without adding header height. The full saved phrase is intentionally replaced by a CSS short label on mobile, so the audit's zero-size full-text finding is manually resolved against its actual 12 px painted label in [the header check](evidence/after/mobile-header-check.json).

`node --check app/assets/app.js` passed. The repository-required `python3 scripts/check.py` exited 0 and emitted unrelated repository broken-link warnings; their output was recorded without opening the referenced files.

## Reproduce

Use the existing documentation server at `http://127.0.0.1:5840`. From the repository root:

```sh
node docs/studies/current-input/continuation/explore-baseline.mjs
node docs/studies/current-input/continuation/compare-alternatives.mjs
node docs/studies/current-input/continuation/verify-continuation.mjs
node docs/studies/current-input/continuation/verify-header.mjs
node docs/studies/current-input/continuation/final-replay.mjs
```

Each script creates isolated browser contexts and seeds the supplied `baseline/entered-work.json`, adapting only its origin to the existing server. It does not operate a person's existing browser profile.

## Source and execution record

The original source remains in `baseline/`; the delivered static app is in `app/`. The storage key and data schema are unchanged. The patch covers only the overlap flow and the two observed header accessibility details.

[Execution record](evidence/run-record.json) contains the actual recorded start and finish timestamps, elapsed wall time, all input files read, source references, failure-path injections, observed repairs and interventions. No human intervention or implementation failure occurred. The supplied task, registration, input skill and baseline were not modified.

The next open opportunity is a volunteer-centric view of workload and breaks. It is recorded for a future request.

[Original screenshots](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/continuation/evidence) follow the paths recorded in this study.
