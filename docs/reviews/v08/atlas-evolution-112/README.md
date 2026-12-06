# Training Atlas — evolution 112

**The seven-file frontend candidate is ready for integration. All four cold107 findings have matched before/after evidence.** The original cold107 review remains frozen at **88.5/100, World-class: No**.

- Candidate: `.artifacts/atlas-evolution-112/dist-frozen`
- Baseline: `.artifacts/atlas-evolution-104/dist-integrated-actual`
- Durable task: `81a0e86e223a4db0a4f2c42b42cfb4be`
- [Exact manifest](manifest.json) · [Structured results](results.json) · [Frontend patch](source.patch)

## Observed changes

| Finding | Baseline observation | Candidate observation | Evidence |
| --- | --- | --- | --- |
| Save followed immediately by reload loses the note edit. | The full note reverted while the editor still displayed **儲存中…**. | Both immediate-reload attempts restore the complete edited note; native Undo and Redo are exact. | [Baseline timing and full strings](../../../../evidence/v08/atlas-evolution-112/baseline-click-reload.json), [candidate attempt 1](../../../../evidence/v08/atlas-evolution-112/candidate-click-reload-1.json), [attempt 2](../../../../evidence/v08/atlas-evolution-112/candidate-click-reload-2.json) |
| Desktop set headings are too small. | 12px font, 19.2px line height. | 14px font, 21px line height. | [Baseline fields](../../../../evidence/v08/atlas-evolution-112/baseline-findings.json), [candidate fields](../../../../evidence/v08/atlas-evolution-112/candidate-findings.json) |
| Home shows unused bench/deadlift slots and omits the recorded shoulder press. | Squat 84.4 kg, bench —, deadlift —. | Squat 84.4 kg / previous 81.6 kg; shoulder press 42.2 kg / previous 40.6 kg. Each estimate is labeled and opens its exercise analysis. | [Before](../../../../evidence/v08/atlas-evolution-112/02-baseline-home-actual-exercises.png), [after](../../../../evidence/v08/atlas-evolution-112/05-candidate-home-actual-exercises.png), [all sizes and analysis links](../../../../evidence/v08/atlas-evolution-112/home-size-values.json) |
| First template creation says “save new version.” | **儲存新版本** on a virtual template with revision 0. | **建立模板**; saving creates a native plan and its first version. Existing saved plans retain version wording. | [Candidate findings](../../../../evidence/v08/atlas-evolution-112/candidate-findings.json), [native records](../../../../evidence/v08/atlas-evolution-112/candidate-native-records.json) |

The home summary uses the existing exercise-analysis calculation, the athlete's selected 1RM formula, and the latest two recorded sessions in the existing 183-day window. Its “View all” action opens exercise analysis. The native UI check also opens shoulder-press analysis and confirms that the powerlifting entry remains available.

## Save timing and the implemented behavior

The minimal cold107 reproducer clicks **Save** and immediately reloads. Its original failure, report, score and rubric remain untouched. This round records the editor's actual state during that sequence.

| Native action sequence | Baseline | Candidate |
| --- | --- | --- |
| Edit the middle of the long note → click Save → immediately reload | Full-string comparison fails; previous value returns. The editor was present and busy at the last observation. | Full-string comparison passes in both attempts. The interrupted edit returns in the native note editor. |
| Click Save → wait for the editor to close → immediately reload | Full-string comparison passes. | Full-string comparison passes. |

The baseline already awaited `repo.get`, `owner.write`, the native repository commit and refresh before closing the editor. The source change saves note input through the existing `persistTrainingValue` / `pendingTrainingWrite` queue, restores that input when the editor opens, and removes it after the normal save completes. The note's original value accompanies the draft so the existing field-conflict comparison retains its edit base.

After an interrupted save, reopen the note and save the restored input to complete the record write. The final native export verifies that the edited note is present in the actual session record.

No timed delay is inserted before any reload in these checks. The completed-save checks use the editor's disappearance as the observed completion event.

- [Baseline completed-save reload](../../../../evidence/v08/atlas-evolution-112/baseline-close-reload.json)
- [Candidate completed-save reload](../../../../evidence/v08/atlas-evolution-112/candidate-close-reload.json)
- [Native Undo/Redo full-string evidence](../../../../evidence/v08/atlas-evolution-112/native-undo-redo.json)
- [Complete recorded operations](../../../../evidence/v08/atlas-evolution-112/ui-replay.jsonl)
- [Original cold107 failure and frozen score](../atlas-cold-107/phase1.md)

## Complete native data

The starting fixture is the original cold107 native backup, imported through the UI into an empty owned runtime. It includes both completed workouts, two long bilingual notes, ten ordered sets, the original template and its first version.

The middle-note edit changes the first note from **7,574 to 7,582 Unicode codepoints**. The second remains **4,189**. Both retain their full paragraphs, long unbroken token and final sentinel. Creating **E112 · 基礎力量延續模板** adds two native records.

### Original fixture → candidate export

| Check | Actual result |
| --- | --- |
| Original records | All 20 retained |
| Original IDs | All retained |
| Original relative export order | Equal |
| Original set, block and template ordering | Equal |
| Original native relationships | All 48 equal, with their target records present |
| Original data changes | Exactly the authored middle edit in the first session's note |
| Other original data payloads | Equal |
| New records | One plan and one plan version |
| Final count | 22 records |

[Complete original-fixture comparison](../../../../evidence/v08/atlas-evolution-112/original107-native-preservation.json) contains every changed field, the original and final note strings, native relationships, IDs and ordering.

### Candidate export → fresh account import → native re-export

The second runtime and browser profile first display **尚無訓練紀錄**. The original UI imports the complete candidate archive and reports 22 restored records. Both notes are then opened through the UI and compared in full before a new native backup is downloaded.

| Check | Actual result |
| --- | --- |
| Records | 22 → 22 |
| Kinds | exercises 2; sessions 2; blocks 4; sets 10; plans 2; plan_versions 2 |
| IDs | All equal |
| All data payloads and nested fields | Equal |
| Export record sequence | Equal |
| Set/block/template order | Equal |
| Native references | All 52 equal; every target record present |
| Record timestamps | Equal |
| Full record objects | 22 `userId` remaps |
| Complete note text | 7,582 and 4,189 codepoints, both exact |

The owner mapping is:

```text
a5366eb0-d033-458c-9bf3-b8c95f839f6e
→ e3144cac-1c25-4b52-8af8-aae213e23798
```

The new backup envelope has its own creation time and ID, its owner follows that mapping, and its snapshot revision changes from 25 to 22. Every difference is listed in the comparison.

- [Candidate native archive](../../../../evidence/v08/atlas-evolution-112/candidate-final.atlas)
- [Restored native archive](../../../../evidence/v08/atlas-evolution-112/native-restored.atlas)
- [Full value, ordering and relationship comparison](../../../../evidence/v08/atlas-evolution-112/native-value-order-relationship-comparison.json)
- [Fresh account before import](../../../../evidence/v08/atlas-evolution-112/14-blank-profile-before-restore.png)
- [Restored UI note strings](../../../../evidence/v08/atlas-evolution-112/fresh-restore-note-values.json)
- [Expected complete fixture strings](../../../../evidence/v08/atlas-evolution-112/expected-fixtures.json)

## Whole-browser offline restart

The candidate persistent browser is completely closed. Its owned runtime exits 0 and port 24212 is observed closed. A new browser starts with the same profile and `offline=True` before loading the application.

Both complete notes and all ten sets' weight, repetitions and RPE match the exported fixture. This includes the second completed workout and its original relationships.

- [Shutdown, offline settings, complete expected/actual strings and set values](../../../../evidence/v08/atlas-evolution-112/whole-browser-offline.json)
- [Native note after offline cold start](../../../../evidence/v08/atlas-evolution-112/14-full-browser-offline-note.png)

## Four viewports and actual doubled text

The targeted states are the training editor, long-note editor and revised home summary. Each is measured at normal text and actual 2× text at all four viewports.

| Viewport | Normal | Actual 2× |
| --- | --- | --- |
| 1440 × 960 | Complete | Complete |
| 390 × 844 | Complete | Complete |
| 320 × 568 | Complete | Complete |
| 390 × 480 | Complete | Complete |

The 24 accepted cases retain a **16px root**, **browser zoom 1** and **visual viewport scale 1**. Measured text elements have font-size ratios of 2, and elements with numerical line heights have line-height ratios of 2. No measured visible text element extends horizontally beyond the viewport.

The native RPE selects retain `appearance: auto` and computed `line-height: normal`. Their font size doubles from 16 to 32px. The literal every-element numerical line-height gate remains **false**.

All **80 accepted control checks** are within the viewport after scrolling and pass their center hit-test. The 320px / 2× run also opens the native RPE select and closes it with Escape. The note's Save button has a visible 2px focus outline; Escape closes the editor. At 390 × 480 / 2× the entire final note line and emoji are visible above Save and Settings.

The first training pass left the More menu open after template creation and recorded 14 obstructed hit-tests. Closing it through its native toggle changes `aria-expanded` from true to false; the 16 weight/RPE checks then all pass. The original pass, its screenshots and all measurements remain in the evidence. There are 32 recorded display cases in total, including those eight initial menu-open cases.

- [Computed typography and geometry](../../../../evidence/v08/atlas-evolution-112/display-matrix.jsonl)
- [All control measurements](../../../../evidence/v08/atlas-evolution-112/control-reachability.jsonl)
- [Full note at every size and keyboard results](../../../../evidence/v08/atlas-evolution-112/note-size-values.json)
- [320px training controls at 2×](../../../../evidence/v08/atlas-evolution-112/10-training-320x568-text2-controls.png)
- [390 × 480 note tail at 2×](../../../../evidence/v08/atlas-evolution-112/09-note-390x480-text2-tail.png)
- [320px shoulder-press summary at 2×](../../../../evidence/v08/atlas-evolution-112/11-home-320x568-text2.png)

## Source and integration

| Actual frontend file | Change |
| --- | --- |
| `apps/web/src/components/WorkoutForm.tsx` | Persist and restore interrupted note input through the existing training metadata queue; clear it after successful save. |
| `apps/web/src/components/SetLogger.css` | Increase desktop set headings to 14px / 21px. |
| `apps/web/src/components/AthleteProgress.tsx` | Add the recent-exercise summary using existing exercise analysis and display units. |
| `apps/web/src/components/OverviewStrength.tsx` | Load the recent-exercise summary in the existing home block. |
| `apps/web/src/components/TodayOverview.tsx` | Name that existing block “Exercise progress.” |
| `apps/web/src/pages/Overview.css` | Let the available exercises and viewport determine the summary's columns. |
| `apps/web/src/pages/Plans.tsx` | Use “Create template” for a revision-zero template. |

The [manifest](manifest.json) identifies every changed file and its exact source root. Complete [preimages](../../../../evidence/v08/atlas-evolution-112/preimages/) and [candidate source files](../../../../evidence/v08/atlas-evolution-112/source/) are archived under evidence. Every actual source file still matches its saved preimage at the final source check.

The actual source tree, its git state, backend, database, service configuration and running service are unchanged by this builder. Root integration can review the seven-file patch, copy the archived candidate files to those exact preimages, then build and publish through the actual project's established flow.

The staged typecheck and production Vite build both exit 0. Dependencies and exercise media are shared with the actual project.

- [Build/typecheck results](../../../../evidence/v08/atlas-evolution-112/candidate-checks.json)
- [Typecheck log](../../../../evidence/v08/atlas-evolution-112/candidate-typecheck.log)
- [Production build log](../../../../evidence/v08/atlas-evolution-112/candidate-build.log)
- [Browser page errors: zero](../../../../evidence/v08/atlas-evolution-112/browser-errors.json)

## Replay and retained evidence

- [Candidate construction](apply-candidate.py)
- [Candidate build](build-candidate.py)
- [Persistent native UI worker](ui-worker.py)
- [Typography and control probes](ui-probes.py)
- [Native container comparison](compare-native.py)
- [Result collection](collect-results.py)
- [Every executed UI command, including unsuccessful attempts](../../../../evidence/v08/atlas-evolution-112/ui-replay.jsonl)
- [Complete raw output](../../../../evidence/v08/atlas-evolution-112/raw-results.txt)

The worker runs with the existing `/home/nvidia/ping/markword/.venv/bin/python` and the shared Chromium installation. Native UI commands use the neutral [thin-runtime launcher](../atlas-evolution-78/start-thin-runtime.py), the original cold107 archive, and owned ports 24212/24213. Source construction and build are separate recorded steps; the browser steps use the frozen output paths in the manifest. Start with empty owned runtime/profile directories when replaying the import flow, and preserve this evidence as the original run.

The native comparison is independently replayable from the retained archives:

```bash
/home/nvidia/ping/markword/.venv/bin/python \
  docs/reviews/v08/atlas-evolution-112/compare-native.py \
  evidence/v08/atlas-evolution-112/candidate-final.atlas \
  evidence/v08/atlas-evolution-112/native-restored.atlas \
  evidence/v08/atlas-evolution-112
```

[Cleanup evidence](../../../../evidence/v08/atlas-evolution-112/cleanup.json) records the owned runtimes and browser profiles removed after verification, closed ports, and final disk use. The candidate source, frozen build, native archives and evidence remain available for integration and independent review.
