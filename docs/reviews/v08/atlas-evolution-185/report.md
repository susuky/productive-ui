# Atlas evolution185 — frozen frontend handoff

## Outcome

The candidate is frozen at **2026-12-07T11:53:00.913770+00:00**, with module **index-DgaqTZDt.js**. Build and typecheck exited 0. The 10 changed actual frontend files equalled their retained preimages at that freeze time.

The completed native journeys cover original online import/export, independent fresh restore/reexport, complete pending-plan continuity, immediate preference backup, native inline keyboard Undo/Redo and blur commit, whole-Chrome plus whole-runtime cold offline start, offline restore to independently warmed empty profiles, and reconnection followed by reload and full export. The final reconnection comparison has **0 record-frame differences and 0 frame differences**. The full metadata differences are retained.

The actual Atlas frontend was read-only throughout this builder task. Root integrates only these 10 files, retaining the six concurrent actual source edits recorded in baseline-source-map.json, and deploys the exact tested frozen dist.

## Provenance and scope

- Project: /home/nvidia/ping/productive-ui
- WebCodex task: 2dc0560af1f54a00898bd8399aa6edd5
- Managed driver: 74165812ce2541c4a6c1f61c253724b9, OS PID 3231800
- Baseline dist: /home/nvidia/ping/productive-ui/.artifacts/release-integration-171/dist-frozen-layout
- Baseline module: index-Cbyd7Id6.js
- Source baseline: /home/nvidia/ping/productive-ui/.artifacts/release-integration-171/frozen-layout-source
- Frozen candidate: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-185/dist-frozen
- Thin source: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-185/source
- Original observations: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-cold-176 and /home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-176

Cold176 observed the earlier index-B1pGGHqu.js. Its later draft was UNSEALED. No score or criterion was rewritten and no builder replacement grade is assigned. The 96px header-margin issue had already been corrected in the Cby baseline.

The original176 task and its processes, files, ports, browser, corpus and exports were untouched. All runtime operations used owned ports 24360–24363, independent DB/auth/media folders under W185 and read-only shared backend source. Port19544 and PID3307356 were untouched. No Git operation, actual backend/DB/env/config mutation, or actual service restart was performed.

## Minimal integration files

Preimage root: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/source-preimages

After root: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/source-after

| Relative source path | Before bytes | After bytes | Change |
| --- | ---: | ---: | --- |
| apps/web/src/App.tsx | 83958 | 84635 | Complete a pending native offline restore before ordinary client sync |
| apps/web/src/components/BackupBundles.tsx | 18696 | 19550 | Build browser backups from current complete local work; route offline restore through existing local/native primitives |
| apps/web/src/components/MediaAttachments.tsx | 16544 | 16576 | Display useful small-file units |
| apps/web/src/components/SetLogger.css | 22588 | 22609 | Intrinsic value widths, 2px gaps and existing compact numbered controls |
| apps/web/src/components/SetLogger.tsx | 87473 | 87376 | Commit edits to previously recorded sets on native blur; retain numbered check action and accessible names |
| apps/web/src/lib/exercise-names.ts | 3715 | 3943 | Known-catalog English display casing and reverse-lunge aliases |
| apps/web/src/lib/exercises.ts | 17255 | 17637 | Localize catalog equipment display |
| apps/web/src/lib/offline-backup.ts | 10480 | 16394 | Merge local plan drafts into native header; restore native rows/media/drafts offline; finish native server restore on reconnection |
| apps/web/src/lib/preferences.ts | 1946 | 2264 | Shared B/KiB/MiB/GiB display formatter |
| apps/web/src/styles/shell.css | 15917 | 15973 | Wrap desktop navigation at intrinsic text width and fit mobile navigation labels |

Exact patch: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/source.patch

Per-file source manifest: /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json

The manifest records each absolute before/after path, byte length, changed line counts, actual/preimage equality at freeze, dist entries and shared asset links. It contains no generated digest mechanism. The two heavy public asset directories remain shared; dependencies and backend source are shared read-only.

## Findings and operated outcomes

| Finding | Cby baseline / retained observation | Candidate result |
| --- | --- | --- |
| F1 complete online backup loses unsaved Add session plan | Native source reload restored the complete local draft; the online native file restored 85 saved records into a fresh account but Add session opened with an empty title and zero exercises | Native complete file carries the current plan-form data in the existing header. All 83 form values, full title, two exercise entries, complete set prescriptions, rest, notes, IDs, entry order and program relation survive online fresh restore, cold offline restore and reconnection |
| F2 cold offline restore rejected | Whole Chrome/runtime closed; warmed empty profile launched offline before first navigation. Native preview worked; Confirm returned “Offline. Connect to use backups.” | Original176 cold file and candidate cold file each restored 86 records and 2 attachments through native UI while every owned runtime port remained closed |
| F3 immediate backup reuses stale preferences | Europe/London was saved and reloaded. The immediate online file was byte-identical to its preceding backup and a fresh profile showed Asia/Taipei | Immediate complete backup contains the new display preference. Independent fresh restore and cold offline restore show Europe/London and Monday |
| F4 logged inline edit remains draft | Cby differs from the earlier176 observation: local reload showed 5, while complete export still held committed reps6. The original mistaken before-event label was retained with an explicit correction | Real keyboard 6→5, Undo→6, Redo→5, Tab→commit, Reload→5. Native export, fresh restore, cold restore and reconnect preserve committed reps5 |
| F5 2× control/navigation clipping | Desktop Workouts and repeated Done text were clipped. The initial candidate widened Done and produced a measured 13.96875px overlap at320 | Existing numbered check control and complete Record/Edit accessible names remain. Native value columns use intrinsic minimum widths, 2px gaps and no extra next-set inline inset. No added normal320 row. Final measured navigation clipping, metric overlap, value overflow and horizontal viewport overflow are0 |
| F7 reverse lunge search | “reverse lunge” returned no result; the catalog item was “dumbbell rear lunge” | Same native search immediately returns Dumbbell Rear Lunge |
| F8 English catalog presentation | Known-catalog names used inconsistent lowercase and Chinese equipment labels | Known-catalog English names and equipment display consistently; stored user strings and saved exercise records are unchanged |
| F9 small attachment size | Existing original media display used MiB rounded to one decimal, yielding0.0MB for the retained PNG | Native original bench attachment displays34.2KiB for34982bytes, with its complete original annotation and original1200×800 preview |

The browser backup path reuses the existing native container, schema version, writer, reader, complete server/source frames and restore API. The saved rows come from the current local repository; current plan forms travel in header.planDrafts. Offline restore uses the existing repository snapshot and media chunk storage, remaps owner fields, and retains record identities, revisions, times and relationships. On reconnection, the existing native server restore finishes before ordinary synchronization reads the account.

Historical recorded-set edits use the existing record operation when a native input/select/textarea loses focus. Unrecorded planned sets retain their explicit numbered record action. The native input nodes and keyboard undo behavior remain intact.

## Original corpus and exact data comparison

The original online and cold files were retained byte-for-byte under E185/inputs. corpus.json and the two source PNG files were also retained byte-for-byte. original-input-preservation.json records direct complete byte equality.

The saved corpus contains85 records:

| Kind | Count |
| --- | ---: |
| exercises | 12 |
| sessions | 4 |
| blocks | 14 |
| sets | 44 |
| plans | 3 |
| plan_versions | 3 |
| training_blocks | 1 |
| media_assets | 2 |
| media_links | 2 |

The cold corpus includes one display preference, for86 records. The two original images are bench-setup-avery.png (34982bytes) and hotel-carry-route-avery.png (37775bytes). The complete958-byte equipment-context text is retained as an input and in the original authored media annotation.

The pending plan was authored natively from the complete frozen176 form strings. Its native-generated plan, version, schedule and entry IDs were then preserved across every export/restore. The source and each restored form contain83 inspected controls. Its unsaved state remains an unsaved plan; the existing unfinished workout remains planned.

Every comparison covers the entire decoded native payload, all fields and array positions, all record IDs, relationships, data objects, revisions, created/updated/deleted fields, source/import frames, metadata and full media bytes. Owner remaps are enumerated with before/after values. Full differences are not normalized away.

Primary comparison files:

- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/native-case-results.json
- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/all-native-differences-and-owner-remaps.json
- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/original-online-to-final-full-by-id.json
- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/comparisons/*/comparison-full.json
- Every comparison directory also retains full source/restored headers, expanded records, native frames and decoded complete media.

| Comparison | Records | Record identity/order/data/revision/time checks | Original media bytes |
| --- | ---: | --- | --- |
| before-online | 85→85 | Exact except enumerated owner metadata | Both exact |
| after-original-unmodified | 85→85 | Exact except enumerated owner metadata | Both exact |
| after-online | 85→85 plus pending plan | Exact; draft differs only in owner-scoped fields | Both exact |
| after-settings | 86→86 plus pending plan | Exact | Both exact |
| final-online | 86→86 plus pending plan | Exact | Both exact |
| final-cold-original | 86→86 | Exact; original header gains empty planDrafts metadata | Both exact |
| final-cold-candidate | 86→86 plus pending plan | Exact; draft differs only in owner-scoped fields | Both exact |
| final-reconnected | 86→86 plus pending plan |0record differences,0frame differences | Both exact |

The intentional saved-data differences from the original85-record online corpus are fully listed in original-online-to-final-full-by-id.json:

1. Set0c985ea1-581c-4580-b685-33a601753dae: reps6→5, revision1→2, updatedAt changes from the real native commit.
2. Session7ba35b29-754f-47b4-b896-ae5c5cfe32b3: the exact original176 offline paragraph is appended, revision3→4, updatedAt changes from the real offline save. The resulting complete note equals the original176 cold note.
3. Preference76818294-baf0-4c8b-afab-dc612ce2717e is created through native Save display settings: English, kg, cm, Europe/London, Monday. Its generated ID and exact timestamps are preserved after creation.
4. Each independent account has the enumerated owner remaps. Every original85 record ID remains, with original relative ordering and relationships.

The1049-character full unfinished-workout note also completed a real native middle-character edit, Undo, Redo, restoration of the complete original, Save and Reload. Full before/edited/undo/redo/reloaded strings are retained in raw/after-note-keyboard-continuity.json.

## Whole-browser and whole-runtime cold evidence

final-cold-stop-proof.json records54 owned Chrome processes closed and four owned runtime children exiting0. Ports24360–24363 were all closed. Shared19544 remained listening;176 ports were observed read-only.

Three new persistent Chrome launches recorded about:blank and navigator.onLine=false before first navigation:

- cold-source-before-first-navigation.json
- cold-original-before-first-navigation.json
- cold-candidate-before-first-navigation.json

All use the final index-DgaqTZDt.js candidate. The source changed the full MixedC note through native keyboard and Save while offline, reloaded it, inspected the complete pending plan, and exported a full native file. Independent warmed empty profiles then restored the original176 cold file and the candidate cold file through native file selection, preview and Confirm.

The cold candidate displayed committed bench reps5 and Europe/London. Native preview loaded the original bench image from a local blob at1200×800. After only the owned24363 runtime restarted, the restored candidate reconnected, reached Synced, reloaded, reexported, and reopened all83 pending-plan controls exactly.

## Text enlargement and visual evidence

All four viewports were measured at normal text and actual non-root2×. The root stayed16px and zoom1. Every visible text/control font and every finite numeric line height were measured before/after. Native normal line heights remain explicitly unknown.

| Viewport | Visible font pairs at2× | Numeric line-height pairs at2× | Native normal line heights |
| --- | ---: | ---: | ---: |
|1440×960|100/100|94/94|6|
|390×844|93/93|87/87|6|
|320×568|92/92|86/86|6|
|390×480|93/93|87/87|6|

Final horizontal navigation clipping, metric overlap, native value-width failure and horizontal viewport overflow are0 for the operated states. The13 expanded desktop navigation entries and all5 mobile labels are included. At320×568 and390×480, native first-input clicks place a complete three-field set in usable view; normal320 gains no dedicated extra row.

The initial candidate and its13.96875px overlap remain in source-initial-candidate, dist-initial-candidate and after-initial-working evidence. An always-reflow20rem build was retained as an abandoned candidate and was not presented as a passed test. The final source keeps the original narrow reflow threshold and preserves the native controls.

Actual screenshots inspected include the initial desktop and320 failure states, final desktop2×, final320/390×480 operated states, matched baseline/final first-input320 frames, native reverse-lunge search, English catalog, original attachment size/preview, cold restore completion, full restored plan note and reconnected London settings.

The first operated wheel screenshots remain. Their geometry was captured while the wheel could still be settling. The matched first-input-click screenshots use a settled frame and are the evidence for the first-input comparison.

## Preserved harness failures

failure-ledger-raw.json retains all13 driver failures with their original error text; driver-output.log and driver-commands.jsonl retain the full sequence. They include incorrect initial native headings/button selectors, a nested disclosure required before entering rest, a comparison-result key mismatch, the first text-audit conversion syntax error, runtime tuple/profile argument mistakes, a multiple-alert locator, a navigation state race, native per-character undo grouping, the completed-workout Reuse action name, and an open menu intercepting an attachment-entry click.

These were corrected in the driver and rerun against the same owned work. Product before-failures and the initial candidate layout failure remain separate and unchanged. The F4 Cby local-reload observation has an explicit correction event; the report uses the committed native payload as the actual save finding.

## Build, closure and replay

Build logs and results:

- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/build-compact-followup.log
- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/typecheck-final.log
- /home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-185/build-results.json

The final owned process closure is recorded in final-owned-process-close-proof.json. All owned browser profiles and runtime DB/media/backups/export/auth copies were removed after their complete native files and evidence were retained. Runtime logs remain. The reported root filesystem use at freeze was68%, below80%.

Executed workflow definitions and replay evidence:

- driver-commands.jsonl and driver-output.log in E185
- setup-harness.py, native-journey.py, text-audit.py, layout-evidence.py, runtime-ops.py and build-thin.mjs in D185
- Exact source freeze operation in D185/freeze-source.py
- Neutral independent-runtime entry in D185/start-neutral-runtime.py

The neutral launcher takes --dist, --state and --port, creates private authentication and an independent database under the supplied state directory, shares backend source read-only, and imports no fixture.

Example for a new reviewer using their authorized empty port/state:

    /home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-185/dist-frozen --state /path/to/reviewer-owned-state --port REVIEWER_OWNED_PORT

Private authentication is kept in that state directory. The launcher prints its location and process metadata without printing credentials.
