# Release queue — existing-product improvement

[Improved app](app/) · [Original app](baseline/) · [Matched desktop views](evidence/matched-desktop.jpg) · [Matched phone views](evidence/matched-mobile.jpg)

## Working result

The queue opens as a full-width ledger. Every release keeps its ID, complete title, service, status and owner together; desktop also exposes the original release note. A native owner field in each row saves immediately. Opening a release adds its contextual detail pane, explicit Save, Archive/Restore and previous/next navigation. Phones use a single-pane journey.

All eight original records, notes, initial owners, statuses, ordering and storage keys remain intact. The task, registration, baseline and frozen skill input were not modified.

Source: [index.html](app/index.html), [styles.css](app/styles.css), [app.js](app/app.js).

## Brief and visual direction

**Person and goal:** a daily release-queue user who needs to recognize blocked work, confirm ownership and keep moving.

**First action:** choose a status or change an owner directly in the queue.

**Completed result:** the correct assignment is saved and the queue remains usable.

**Devices:** desktop and a short phone.

**Must survive:** original records, all search scopes, status counts, detail, assignment, archive/undo/restore, CSV export, session context and phone return position.

The visual thesis is a precise release ledger: aligned records dominate; a forest-green selection band identifies the current release; a larger detail title connects list and active object. Familiar system UI type supports scanning, while monospace identifiers distinguish stable IDs. Green and amber retain the baseline's ready/blocked meanings.

The baseline's green identity, whole-row selection, original notes and list/detail model were worth keeping. Repeated title/caption layers, a permanently empty detail region and repeated return navigation created avoidable work.

## Rendered alternatives

Both routes used the same eight records, REL-107 selected, and 1440 × 900.

| Route | Evidence | Decision |
| --- | --- | --- |
| Aligned ledger and detail | [Preview](evidence/alternatives/ledger.html), [render](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/alternatives/ledger.png) | Chosen: stable order and aligned deciding values support repeated scanning. |
| Status-grouped board and detail | [Preview](evidence/alternatives/board.html), [render](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/alternatives/board.png) | Rejected: grouping splits the original sequence across columns and spends more height per release. |

Both previews were operated: selecting REL-105 showed its original note; choosing Alex and Save updated its in-memory assignment. They are composition previews. The delivered app includes complete persistence and recovery.

The routes were inspected at normal size and as [thumbnails](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/alternatives/thumbnails.jpg). The chosen grammar continues through selection, editing, empty results, failed saves and phone detail.

### External craft anchor

[Linear's official Triage documentation](https://linear.app/docs/triage) and two supplied screenshots were inspected:

- [Queue](evidence/reference-linear-triage.jpg): titles lead, metadata follows in a disciplined second tier, and separators establish a steady scanning rhythm.
- [Responsibility control](evidence/reference-linear-triage-active.jpg): an occasional control stays attached to its existing toolbar and reveals information at the point of use.

The standard was a legible operational surface with contextual tools. This queue's specific advantage is visible owner editing and original release notes in its default desktop view. The reference was inspected as documented imagery.

### Chosen decisions

- Collapse unused detail space and expose actual notes in the default desktop ledger.
- Keep statuses and counts together in the toolbar; remove the repeated queue caption.
- Increase record-title size while recovering space from framing.
- Save direct row assignments synchronously; preserve explicit Save in detail.
- Retain per-release drafts through neighboring items and tab reload.
- Place Archive/Restore in the detail's existing metadata/action region.
- Keep previous/next with the return controls.
- Preserve title, ID, service, status and owner on a phone.
- Keep keyboard focus meaningful after saving, removing, undoing or reaching a navigation endpoint.
- Retain a failed assignment and expose Retry beside its field. Saved feedback follows a successful write.

The owner fields create more visible control geometry than the reference's quiet list. Their explicit affordance makes the new immediate-assignment behavior discoverable.

## Preserved baseline behaviors

| Operation | Observed result |
| --- | --- |
| Title, ID, service and owner search | Case-insensitive matches; filtered-empty recovery restores active records and Search focus. |
| All active, Blocked, Ready, Archived | Original scopes and data-derived counts remain. |
| Select a release | Complete original title, service, note, status and owner remain available. |
| Detail assignment and Save | Stored owner survives immediate reload. |
| Archive | Leaves the current active scope after the write succeeds. |
| Undo | Recovers the previous blocked/ready state. |
| Restore from Archived | Restores the saved previous status and updates the scope. |
| Export CSV | Same releases.csv name, five columns and all-record scope. |
| Phone Back | Retains query, filter, scroll and originating-row focus. |
| Escape | Returns to the originating row. |
| Resume | Existing selected/query/filter/scroll keys remain compatible; drafts are additionally retained. |

## Matched measurements

Fresh browser contexts, original data, active scope, no query, no selection, no scroll, device pixel ratio 1 and settled system fonts. Playwright Chromium ran the frozen measureWorkspace helper with workspace #queue and records .record. Text selectors: .release-name strong before, .release-info strong after.

| Observed value | Before | After |
| --- | ---: | ---: |
| Desktop viewport | 1440 × 900 | 1440 × 900 |
| Queue y position | 276.5 px | 197 px |
| Complete, reachable records | 7 | 8 |
| Record title size | 14 px | 16 px |
| Visible queue width | 985 px | 1382 px |
| Visible queue height | 607 px | 615 px |
| Phone viewport | 390 × 664 | 390 × 664 |
| Queue y position | 253 px | 185 px |
| Complete, reachable records | 4 | 5 |
| Record title size | 14 px | 15 px |
| Visible queue height | 411 px | 479 px |

These are clipped geometry and 5 × 5 elementFromPoint reachability measurements. All sampled points in the measured list regions were reachable. Screenshots also show the painted result.

### Matched assignment task

Task: assign REL-107 to Mina and continue in the queue.

| Device | Before | After |
| --- | --- | --- |
| Desktop | Open release → choose Mina → Save: **3 actions** | Choose Mina in the row: **1 action** |
| Phone | Open release → choose Mina → Save → Back: **4 actions** | Choose Mina in the row: **1 action** |

These are semantic visible-control actions; one native option choice counts as one action. All four replays verified the stored owner and visible queue. Physical pointer clicks and elapsed time were not measured.

## Verification

The main replay passed **24/24 checks**, followed by **6/6 targeted finish checks**. Four matched assignment tasks also completed. No browser page errors were observed.

Verified through the actual interface: search and filtering; empty recovery; saving and immediate reload; original archive/undo/restore and download; direct assignment; owner-search disappearance with useful focus; per-release drafts; row arrows, Enter, native selection, Tab/Enter Save, endpoint focus, slash search and Escape; phone scroll/context return; 390 × 568 actions and hit targets; 320 px long CJK title and assignment; 720 × 450 effective-viewport reflow; actual localStorage failures and Retry for Save, direct assignment, Archive and Undo; file-URL offline opening, editing and reload.

The settled final audit reports **0 findings and 0 manual cases** in desktop default, desktop active, phone default and phone active. The first active audit sampled the short entry animation; the settled replay waits for it to finish. Normal-size final renders were inspected manually.

Commands:

    node docs/studies/current-input/existing-product/evidence/replay.mjs
    node docs/studies/current-input/existing-product/evidence/final-check.mjs
    node docs/studies/current-input/existing-product/evidence/task-comparison.mjs
    node --check docs/studies/current-input/existing-product/app/app.js
    python3 scripts/check.py

The syntax and required repository checks exited 0. The latter listed existing frozen-link exceptions outside this study; those source files were not opened or used as design input.

## Evidence index

- [Run record and actual inspected inputs](evidence/run.json).
- [Failures and interventions](evidence/failures-and-interventions.json).
- [Main replay](evidence/interaction-results.json) and [source](evidence/replay.mjs).
- [Targeted finish checks](evidence/final-check-results.json) and [source](evidence/final-check.mjs).
- [Matched task and settled audit](evidence/task-comparison.json) and [source](evidence/task-comparison.mjs).
- Desktop: [before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/before-desktop.png), [after](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-desktop.png), [before selected](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/before-desktop-selected.png), [after selected](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-desktop-selected.png).
- Phone: [before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/before-mobile.png), [after](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-mobile.png), [before selected](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/before-mobile-selected.png), [after selected](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-mobile-selected.png).
- Difficult states: [Save failure](evidence/after-save-error.png), [short phone saved](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-short-mobile-saved.png), [short phone retry](evidence/after-short-mobile-archive-error.png), [long CJK title](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence/after-long-cjk-mobile.png).

Port 5840's existing server was reused and left running. Only one Playwright worker ran at a time. No private server, dependency installation, external font, Git operation or write outside the owned study directory was introduced.

[Original screenshots](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/existing-product/evidence) follow the paths recorded in this study.
