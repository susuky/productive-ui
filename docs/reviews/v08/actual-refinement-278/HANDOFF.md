# Handoff — actual refinement 278

The candidate source and frontends are frozen. The independent reviewer entry is [REVIEWER-START.md](REVIEWER-START.md); the matched native comparison is [gallery.html](gallery.html). The sealed 264 review and all earlier evidence remain unchanged.

## Changes

**Atlas:** Save commits planned values without recording them. Explicit Log remains the recording action. Full backup includes pending training inputs alongside the existing plan drafts, and native restore restores them to their owning blocks. The date and recorded count share one context, the title has one coherent row, and a single sticky Save remains reachable. Phone Rest / Previous / + controls share one row with 44px targets. The visible brand, exercise-analysis, note, recorded-set toggle, and toast-close controls were enlarged. Empty Today uses the existing Training trends header for Journal and Add entry; populated logs retain their normal timeline. Phone exercise ordering uses the existing Move up/down menu, while desktop drag ordering remains available.

**Kanso:** The notebook filter arrow stays inline. The 320px drawer footer keeps theme and existing utilities together. The sticky tab control shows the actual note title. The existing capture entry indicates a retained draft and file. Title and page-link targets are 44px. At an effective 195px width under native 200% zoom, the existing header wraps its controls to preserve the actual title and separate hit areas; the standard 320/390 layouts remain one row.

## Native result

| Workflow | Observed result | Evidence |
| --- | --- | --- |
| Save planned weight | Original source changed the edited set to recorded; candidate Save and reload retain 0/6 recorded | before-save-planned-became-recorded; fresh-atlas-save61-still-unrecorded |
| Pending 61kg through full backup | Original fresh restore displayed 60kg; candidate fresh restore displays 61kg, unrecorded | before-fresh-pending61-became60; fresh-atlas-pending61-unrecorded |
| Explicit Log and next Save | Touch Log of set 2 produces 1/6 recorded. Its correction persists at 61.5kg; a later Save of planned set 1 at 62.75kg still leaves only set 2 recorded | fresh-planned-log-save.json; runs/073–075 |
| Complete records | Two complete Atlas notes and two complete Kanso notes submitted/reloaded, then checked again in the fresh workspace; next real edits also persisted | atlas-two-records.json; kanso-two-records.json; fresh-two-records-next-edit.json |
| Unfinished work | All 40 original plan fields match after cold and fresh restore. The 148-character capture and its 86-byte original file remain unfinished and unchanged | runs/064,075; draft-file-native-proof.json |
| Originals | All 3 Atlas and 10 Kanso note files downloaded natively online, with all services stopped, and after fresh restore; direct bytes match. Kanso note ownership is unchanged | atlas-native-bytes.json; kanso-native-bytes.json; offline-originals-bytes.json; fresh-originals-bytes.json |

All evidence paths above are under `evidence/v08/actual-refinement-278`; image stems are in `captures`. Native PNGs and their UI-state text are retained, including first failures.

The final native exports retain 108/108 Atlas record IDs and 14/14 Kanso note IDs. All 26 original Kanso history versions remain; the final export contains 30 after the real edits. Only intended note-content appends and explicitly edited set fields changed. See `candidate-atlas-comparison.json`, `candidate-kanso-comparison.json`, `final-atlas-comparison.json`, and `final-kanso-comparison.json`.

The unfinished capture file was obtained through the native workspace ZIP, compared directly with the original ZIP member, and opened in Chrome. Its capture remains unfinished.

## Interaction and cold replay

Save used keyboard Enter; Log, Rest, capture entry, and drawer theme used native touch events. Exercise menu ordering survived reload. Title menu, notes, plan access, and more menu were exercised at native 200% zoom. Kanso title and page-link targets measure 44px; the original targets measured 32.39px and 38.5px.

All owned Chrome processes and services were closed and drained before reopening the existing profiles. Both pages were configured offline before entry while application ports remained closed. Pending 61kg, all plan fields, capture text/file, complete records, and original downloads survived. Two records received service-off edits and reloaded; a second browser restart and server reconnect preserved and synchronized them.

Kanso's navigator.onLine flag changed to true after full document navigations in the CDP replay; raw runs 066/068 retain that observation. Its backend and preview processes remained exited throughout, and all ten downloads completed from the retained workspace. The offline-before-entry setup and exits are recorded in run 063 and runtime-events.jsonl.

## Gates and packaging

- Final Atlas TypeScript/Vite build: `build-eighth-results.json`, both exit 0.
- Final Kanso TypeScript/Vite build: `build-third-results.json`, both exit 0.
- Planned-save regression suite: 28/28 pass in `training-save-tests-final.log`.
- All 16 scoped patch results match the candidate source bytes: `patch-check.json`.
- [Source/build linkage](SOURCE-BUILD-LINKAGE.md), [exact source map](source-map.json), [Atlas patch](atlas.patch), [Kanso patch](kanso.patch), and [combined patch](278-scoped.patch).
- Standalone source/frontend packages: `.artifacts/actual-refinement-278/frozen`. Publication boundaries: [PUBLICATION-MAP.md](PUBLICATION-MAP.md).

## Retained failures and corrections

The original-source Save/recording and pending-backup failures were reproduced after waiting for completed operations. Earlier 264 premature navigation, incomplete restore, and rich-text fill mistakes remain operating errors rather than claims of data corruption.

The 28 baseline test failures came from a missing matchMedia fixture. That fixture and stale semantic-button expectations were corrected before the planned/recorded assertions passed. Early empty-Today composition hid chart children; corrected frames retain the charts. Native 200% exposed overlapping Atlas drag/menu targets and Kanso property/title targets; first and corrected images are retained.

One screenshot captured React Loading, and one immediate post-reload locator result was empty. Subsequent captures waited for the working region. A click on transient Save after a recorded-set correction timed out because the existing blur save had committed; the next observation and reload confirmed 61.5kg and 1/6 recorded. All scripts and raw run results remain available locally.

## Resource receipt

Final shutdown and port status are recorded in `evidence/v08/actual-refinement-278/cleanup.json`. Root owns integration and Git.


Final cleanup at 2026-12-08T11:49:40.616Z: all seven owned Chrome processes and all seven owned application runtime processes have exit code 0 (including previously closed comparison workspaces). All ports 25620–25639 refuse TCP connections. Filesystem usage from df is recorded in cleanup.json. Complete private runtime evidence remains local.

Durable worker exited with code 0 at 2026-12-08T11:50:40.231Z.
