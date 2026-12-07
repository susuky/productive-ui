# Atlas evolution 167 — builder handoff

**Accepted overlay: 13 frontend files. Final compiled artifact: `.artifacts/atlas-evolution-167/dist-delivery`.**

The sealed 161 review remains **86/100**. All F01–F09 findings, deductions, original captures and subsequent failed candidates remain intact. This is an implementation handoff, not a rescore. F02 is explicitly unresolved; `SetLogger.tsx` is excluded from the accepted overlay. F05 and recording-header density belong to the frozen 166 baseline.

## Exact source and integration

Use `source-manifest.json` with `source-before/`, `source-after/` and `source.patch`. Every before file comes from the frozen 166 `current-source` snapshot. The build composes that snapshot, the four frozen 166 overrides and these 13 overrides. Apply each diff against its preimage so concurrent actual work is preserved.

No 167 override targets the four 166 files: `TrainingDate.tsx`, `TrainingComposition.css`, `Training.tsx` or `WorkoutPlanReference.tsx`. The existing plan quick actions/sticky bar, separate hand weights, advanced set fields, previous-set behavior and source data relationships remain in the frozen baseline.

`build.py` uses shared dependencies and public-file hard links, with the existing exercise-media directory referenced by a symlink. It expands the existing `foundation.css` and `shell.css` imports from frozen inputs because PostCSS resolves CSS imports independently of Vite's load hook. It does not copy the repository or node_modules. The exact build mapping is `.artifacts/atlas-evolution-167/delivery-inputs.json`; the final result is `evidence/v08/atlas-evolution-167/delivery-build.json` and its build log.

## Findings addressed

| 161 item | Implementation and observed result |
|---|---|
| F01 | Empty Today keeps Devices and Coach as accessible icon controls in the existing mobile date/header area. Start workout moves from y=328.83 to y=214.59 at 390×480 normal text. |
| F02 | Unresolved. Native 75→77.5 produces Undo7 and Redo77.5 in the unchanged product. A plain native control with the same outerHTML and attributes returns Undo75. A proposed uncontrolled-weight wrapper did not fix it and was excluded. |
| F03 | Catalog entry 0327 (`dumbbell incline row`) gains common chest-supported-row aliases through the existing search-name layer. Exact `Chest-supported dumbbell row` changes from no match to the intended catalog entry. Native selection adds the exercise, and reload preserves it. No catalog/user records are rewritten. |
| F04 | History summaries derive movement names from blocks sorted by their authored position and ID, matching the session detail order. All six restored workout summaries were checked against original native block positions. |
| F05 | Supplied by the frozen 166 baseline. No 167 Reuse-menu edits. |
| F06 | Empty Today date/header gets its content width; the main task uses the remaining column. At desktop 2× the date ends at x=493.53 and the hero starts at x=563.78. The action width follows its column. At 320px 2×, document width falls from352px to320px. Coach and history no longer overlap. |
| F07 | Mobile navigation keeps each ordinary label on one line and uses concise Train with the full Workouts accessible name. The scrollbar gutter no longer removes15px from the mobile viewport. All five items stay within320px at2×. |
| F08 | Mobile plan views use the existing heading area. The calendar toolbar keeps previous/month/next/schedule in one row; year, status and the This month shortcut are within native details. At390×480 the first scheduled card moves from y=470.69 to216.09 at1×, and835.22 to283.00 at2×. The month-options region scrolls above navigation, including the wrapped month at320px. |
| F09 | English creation, library metadata, health-source settings and offline state now use the translation layer. Create, Create plan, Back·Dumbbell, Health data sources and Offline were observed natively. Language option names remain in their own languages. |

## Final native checks

`delivery-empty-*` contains8 final captures:1440×960,390×844,320×568 and390×480, each at normal and true2×. `delivery-calendar-*` contains6 final captures:1440×960,390×480 and320×568, each at normal and true2×. Every doubled capture uses the head stylesheet, keeps root font16px and zoom1, and records0 font mismatches and0 uncovered nodes. The final14-cell matrix has no positive document overflow. Each raw JSON retains all measured geometry and the full font audit.

The native month controls were exercised through previous/next, month selection, status, This month, year, Enter/Escape focus return, schedule-dialog open/cancel, and all three plan views. The final period popup was captured after fresh reload at1× and2×, scrolled natively, and This month was clicked. At390×480 2× its bottom is384px, above navigation at395.59px. At320×568 2× its bottom is468.80px, above navigation at483.59px.

Exact search has matched empty-account before/after captures at1× and2×. Native English Create was clicked once; the named workout persisted after reload. The matched catalog exercise was selected once and remained in the workout after reload. An unchanged SetLogger also retained77.5 after exactly one native Save changes click and reload.

The final fresh profiles loaded `/assets/index-BhIiO4U1.js`, matching the delivery build. Earlier profile restarts exposed service-worker-cached candidates; those captures and diagnostic failures are retained. Final acceptance uses `delivery-*` evidence and the explicitly named matched search/history/language evidence.

## Full native archive ownership

Both initially empty before/after accounts imported `evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas` through the native Restore from complete backup UI. That archive contains98 records,48 sets and2 images. Both accounts then created and downloaded a current native complete backup through the UI.

The raw recursive record-stream comparisons have exactly99 differences each: the header ownerId and98 userId values, required by the destination account. All other record values, IDs, array order, block positions, revisions, timestamps and relations are equal. The native bundle headers retain10 metadata differences in the raw comparison. Both attachment metadata objects are equal, and attachment bytes compare directly equal: JPEG17346bytes and PNG12834bytes. `native-complete-comparison.json` summarizes the result; `raw/before-complete-native-diff.json` and `raw/after-complete-native-diff.json` preserve every field difference. `native-exports/` retains both downloaded native archives. No new hash/checksum/fingerprint mechanism was added.

## F02 root-cause handoff

Actual relative path: `apps/web/src/components/SetLogger.tsx`.

- Unmodified preimage: `source-before/apps/web/src/components/SetLogger.tsx`.
- Excluded candidate: `failed-candidate3/apps/web/src/components/SetLogger.tsx`.
- Full native comparison: `evidence/v08/atlas-evolution-167/raw/numeric-full-native-comparison.json` includes identical control outerHTML, type/min/max/step/inputmode/pattern, complete raw strings, per-key timestamps and beforeinput/input event types.
- Own-descriptor trace: `raw/numeric-own-setter-trace.json`; the element has React's own value descriptor, which was wrapped directly. No value/defaultValue/type/name write occurred during the candidate's keystrokes; `77.` remained an unnormalized string.
- `raw/numeric-defaultvalue-controls.json` and `raw/numeric-type-validity-controls.json` preserve plain native property/attribute/validity controls. They all returned75 on Undo.
- `numeric-diagnostic.py`, `numeric-own-setter-diagnostic.py` and `numeric-prototype-diagnostic.py` retain the exact diagnostic code. `driver-requests.jsonl` and `driver-errors.jsonl` retain all requests, failed assertions and selector errors.

A candidate uncontrolled input did not change the observed failure, so no SetLogger code is accepted. Root integration171 will continue the investigation into the recorded-to-editing presentation transition. No custom undo stack was added.

## Additional retained observations

The matched history and preferences captures were used for order and translation validation. Their existing enlarged-layout overflow remains recorded: history390px 2×113px before and119px after; preferences49px both before and after. These are not included in the14-cell empty/calendar overflow result. Earlier stale-cache popup captures, the too-tall320px popup candidate, all font audits and all failed selector attempts remain in evidence.

## Replay and cleanup

From productive-ui, run the scripts with `/home/nvidia/ping/markword/.venv/bin/python`:

```sh
python3 docs/reviews/v08/atlas-evolution-167/build.py replay-build
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-167/replay.py
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-167/replay.py --numeric
python3 docs/reviews/v08/atlas-evolution-167/native_compare.py evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas evidence/v08/atlas-evolution-167/native-exports/after-restored.atlas
```

The replay script uses a fresh timestamped subdirectory, isolated runtime ports24356/24357, native sign-in/import/export and the frozen before/delivery builds. It preserves native data before removing its disposable profiles/runtime directories. Its assembled syntax was checked; the underlying native operations were executed in the managed driver and retained in JSONL.

Final own-runtime/profile cleanup, retained native data paths, process/port status and disk usage are recorded in `evidence/v08/atlas-evolution-167/cleanup.json`. The shared19544/PID3307356 service is left running. Actual source remains untouched by167; integration and deployment belong to root171.

## Completed cleanup

Own browser/server processes ended;24356–24359 are closed. Shared19544 and PID3307356 remain live. Native data is retained under `evidence/v08/atlas-evolution-167/native-data/`; all owned runtime/profile directories were removed. Final disk usage: **71.861110%**. The managed driver exited0 and was fully drained.
