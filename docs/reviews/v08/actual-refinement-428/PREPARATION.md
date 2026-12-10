# Actual refinement 428 — preparation

## Task and benefit

Task: `47d69181e079418eba2e92dd6196e395`  
Role: author implementation, following the sealed independent PRODUCT review 422.

Make a real Journal query readable at desktop width and reclaim the unnecessary mobile Clear search row. Preserve the existing visual language and all eight Journal views, date navigation, search scopes, filters, records, health readings, notes, plans, original media, history, and unfinished work.

Review 422 is sealed at **85/100**. This author task will report observed changes and actual evidence; it will not replace that score or issue an author score.

## Ownership and current state

This is file-only preparation. No managed execution, runtime, browser, X server, build, import, or source patch has started. The controller is inert until the parent grants one exec slot and allocates ports/display.

Write scope:

- `docs/reviews/v08/actual-refinement-428`
- `evidence/v08/actual-refinement-428`
- `.artifacts/actual-refinement-428`

414 and 422 are immutable. Formal Atlas/Kanso repositories, main Skill, public site, and git staging/commit remain outside the task.

Single controller: `.artifacts/actual-refinement-428/controller.py`  
Browser child: `.artifacts/actual-refinement-428/browser.cjs`

Once allocated, start the controller with argv `["python3", "-u", ".artifacts/actual-refinement-428/controller.py"]`, cwd `.`. Follow the same managed process and durable jobs through delays. All runtime, build, X, and browser children stay under that controller.

## Full input and baseline

Input:

`evidence/v08/atlas-cold-422/natives/50-complete-receiver.atlas`

The preserved native contains 383 records, 7 original media entries, and 12 drafts. Use this complete file for both comparison workspaces. Preserve a complete owned input copy when execution is allocated.

Frozen candidate:

`.artifacts/actual-refinement-414/portable/atlas-refinement-369/after`

The source package, dependencies, build output, and shared media are read-only inputs.

Concrete independent findings to reproduce with the same input and query `90 seconds`:

1. At 1440 × 1000, the search input measured 32.6875 px wide. The typed query and placeholder were clipped despite correct results.
2. At 390 × 844, the first result began around y=353. A separate Clear search action occupied a row although the search input already showed a clear affordance.

These observations define the task. Baseline captures in 428 must show the actual full 422 dataset before editing, rather than substituting an older screenshot or a reduced fixture.

## Source overlay plan

Prepare an owned working copy under `.artifacts/actual-refinement-428/after` after allocation. Reuse existing dependency and full exercise-media locations read-only through owned links; do not duplicate dependency trees or the media catalogue. Keep all mutable build/cache/state/profile files inside 428.

Product changes are limited to these two owned source files:

- `atlas-source/apps/web/src/pages/Journal.css`
- `atlas-source/apps/web/src/pages/Journal.tsx`

The source inspection found that the latest heading already contains the view select while `.journal-toolbar` retains a two-column grid from the earlier layout. Its only controls child consequently occupies the narrow first column. Use one flexible full-width controls column, then verify computed input width and the visible query.

The search summary currently renders a separate Clear search button. Move the explicit, accessible clear action into the search field row, retain a comfortable touch target, and return focus to the search input after activation. Avoid a second browser-native clear affordance where the explicit action supplies the same operation. Keep the search scope and result summary visible, without introducing another row of explanatory copy.

The exact CSS/markup patch will be chosen after the baseline is recorded. No query matching, date-period, filters, domain/storage, import/export, draft, media, or persistence logic change is planned.

Owned build configuration may adjust only output/cache/media paths required by this isolated overlay. Preserve a source diff of the actual two-file patch and the complete build/run logs.

## Evidence and acceptance

Capture before and after from the same full native, query, date range, search scope, scroll position, and viewport:

| State | Viewport | Required observation |
| --- | --- | --- |
| Desktop real query | 1440 × 1000 | Entire `90 seconds` value legible; input and toolbar bounds |
| Narrow real query | 390 × 844 | Single clear action in the input row; first result y-position and visible content |
| Small phone real query | 320 × 640 | Query readable, controls usable, no horizontal overflow |
| Empty query and empty result | Matching widths | No leftover action row; clean return to records |
| Keyboard and touch clear | Desktop and narrow | Actual activation clears the query, restores results, and focuses the input |

Record measured bounds, result count, recorded-set totals, and volume alongside screenshots. The narrow result should move upward by removing the redundant action row, without reducing record text or dropping scope controls. Do not optimize toward a score or a predetermined screenshot number.

Use all eight Journal views: week, day, month, year, custom range, training cycle, exercise, and comparison. Exercise their available date interactions, including previous/next period, jump-to-date, custom boundaries, and comparison boundaries. Test saved reading periods and filter open/close, search scope changes, and clearing a query while filters remain active. Preserve the selected view and date behavior.

Use actual keyboard tab/focus and clear activation; use actual touchscreen tap in a narrow touch context. Check document horizontal overflow and focus visibility at 1440, 390, and 320. Keep the result cards, full notes, and original attachment controls readable.

## Native continuation and preservation

Continue daily work in the full imported candidate through the UI. Use a real existing Journal note, retain its entire original value, make a small traceable continuation, exercise native editing Undo/Redo, and save. Leave and resume actual unfinished work across reload and a closed/reopened browser.

Open full history and plans, inspect health readings, and open/download all seven original media entries with their annotations. Retain long notes and the twelve drafts. Record complete values and the precise intended changes, rather than replacing data with abbreviated fixtures.

Export through the actual native Save workflow. Import that complete export into a newly empty receiving workspace, wait for completion, and continue the existing unfinished work there. Export the receiving workspace as the final complete native deliverable.

Compare original/full received values directly as needed to establish what was preserved and what was deliberately edited. Add no hash, checksum, fingerprint, or separate integrity mechanism.

## First failures and closure

Append first failures as they occur, including the full attempted input, actual error/output, persisted context, and consequence. Follow the same job/process after tool delays. Revisit only concrete remaining risks.

Keep root partition usage below 80%; do not relocate to /mnt. Close both browser contexts and all owned runtime/X/RPC children normally, record their exit outcomes, close allocated ports, then exit and fully drain the single controller. Remove only 428 rebuildable caches after closure; retain unique source, native inputs/outputs, data states, profiles, logs, and evidence.

Final author report: task benefit, exact two-file change, matching before/after evidence, actual functional/native outcomes, first failures, remaining findings, and closure. No self-score.
