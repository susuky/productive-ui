# Training Atlas refinement 36

## Result and scope

The private candidate resolves the four reproduced daily-use findings through seven implementation files and four existing test files. Search uses the existing exercise identity; saving progress leaves an active workout active; Today presents the actual active or completed workout; the meal editor has one compact action row.

The candidate was built from the actual integrated Atlas34 source. The actual repository, production database, authentication, running services, earlier frozen builds, and earlier evidence were preserved. The owned baseline and candidate runtimes and browser contexts are closed. No candidate score is assigned.

- Exact patch: [source.patch](source.patch)
- Exact changed paths: [changed-paths.json](changed-paths.json)
- Full originals and final files: `source-before/` and `source-after/`
- Actual source preconditions: [actual-source-preconditions.json](actual-source-preconditions.json)
- Complete deliverable inventory: [MANIFEST.json](MANIFEST.json)
- Neutral reviewer operations: [NEUTRAL-OPERATIONS.md](NEUTRAL-OPERATIONS.md)
- Integration handoff: [HANDOFF.md](HANDOFF.md)

Evidence paths below are relative to `evidence/v08/atlas-refinement-36/`. Every screenshot was captured from the real local application with the complete synthetic native fixture.

## Reproduced causes and repairs

### Exercise search

On the unchanged source, exact `Back Squat` returned no result; `Squat` found the existing barbell squat. The catalog's common aliases lacked the authored English name.

The existing squat catalog entry now includes `Back Squat` and `Barbell Back Squat`. Existing saved exercises receive common catalog aliases during normal catalog composition. The saved native exercise ID, authored aliases, name, and data remain unchanged. Search displays the existing exercise as already in this workout.

Evidence: `before-back-squat-no-results.png`, `before-squat-results.png`, `before-search-results.json`, `after-back-squat-results-desktop.png`, `after-back-squat-results-phone.png`, `after-search-results.json`. The regression also checks the same owned ID, one catalog identity, unchanged native data, and an empty-account catalog search.

### Save progress and explicit completion

The original handler treated ordinary Save as completion when no planned sets remained. The primary button also changed from Save progress to Complete after recording the last set. A user could click the visible Save progress while the handler still inferred completion.

For the exact browser reproduction, the original completed session was reopened in each owned fixture through the existing native record API: the same complete data and ID, with status active and recordedAt removed. The complete request and response are preserved in `before-progress-fixture-preparation.json` and `candidate-progress-fixture-preparation.json`. No raw database state edit was used for this transition.

The original UI sequence was: open the final bench set, restore it to unrecorded, record it, and click the exact visible 儲存進度 button. The baseline navigated to history, announced 訓練已完成, and stored completed. `before-save-progress-actual-result.png` and `before-progress-actual-result-complete-records.json` preserve the failure.

The active primary now consistently calls the existing progress operation. Only the explicit Finish operation closes a nonlinked session. The existing More → 結束訓練 action remains available. Completed-workout editing still uses ordinary Save; linked-activity completion behavior remains intact.

The same native UI sequence on the candidate announced 訓練進度已儲存, stayed in the same editor, and left the session active with no recordedAt. A new browser context signed in from empty storage, obtained identical complete native rows, and exported the same complete rows through the native backup UI. Explicit Finish was then executed through More, followed by another new context, sign-in, and native export.

Evidence: `after-save-progress-actual-result.png`, `native-after-progress-complete-records.json`, `fresh-progress-complete-records.json`, `native-fresh-progress.atlas`, `after-explicit-finish-history.png`, `fresh-finished-complete-records.json`, and `native-fresh-finished.atlas`.

### Today follows the actual workout

The unchanged Today card offered to start today's workout despite the existing completed five-set session. The candidate uses the existing active session, or the latest completed session for the current day. Its real title, exercise rows, recorded counts, and doses form the card. Active sessions offer Continue; completed sessions offer View workout, targeting the same native session ID. The existing Training entry still provides another workout.

The native scoped Today query now requests children of same-day sessions using the existing includeSessionChildren capability. This supplies the actual blocks and sets to the same component on scoped repositories.

Two real compositions were built with the same complete fixture:

| Composition | Today | Meal |
| --- | --- | --- |
| A | Pale olive record card with the established prominent action | One fixed row: Save plus More |
| B | Charcoal record card, olive top rule, facts before a quieter action | Save plus More in normal document flow |

The pale olive treatment retained the clearest first-look hierarchy against the charcoal page. The final completed card adopts facts before View; the active card retains its established Continue hierarchy. Composition B's in-flow meal action was outside the notes viewport, so the final uses composition A's fixed single row. Both implementations, builds, screenshots, and measurements remain available.

Evidence: `composition-a-today-*.png`, `composition-b-today-*.png`, `before-today-desktop.png`, `before-today-phone.png`, `after-active-today-*.png`, `after-fresh-completed-today-*.png`, and `final-today-native-target.json`.

### Meal editing space

The matched editor uses the original saved meal with its full note, ingredients, and nutrient calculation. Both before and after use the same MealForm and native record. At 390 × 420 with genuine text enlargement, the original Cancel/Discard row and Save row occupied 205.4 px.

The existing ActionMenu now contains Cancel and Discard. Header Close remains available. Save and the 44 × 44 More trigger share one row. Existing discard confirmation, draft recovery, save validation, and persistence remain in use. The meal form's scroll padding keeps the notes clear of the fixed action row.

| Measurement at 390 × 420, text 2× | Before | Final |
| --- | ---: | ---: |
| Modal height | 396 px | 396 px |
| Footer height | 205.406 px | 90.203 px |
| Space between modal header and footer | 109.594 px | 224.797 px |
| Footer top | 203.594 px | 318.797 px |

The editing span increases by 115.203 px. In the final notes capture, the textarea is 332 × 147.594 px, from y130.375 to y277.969; Save is 280 × 65.203 px at y331.797. Both controls are completely within their visible clips and pass all 25 workspace-meter hit points. The opened secondary menu is also reachable at all 25 sampled points. There is no page horizontal overflow.

Evidence: `before-meal-short-notes-text2x.png`, `after-meal-short-notes-text2x.png`, `fresh-meal-short-note-tail-text2x.png`, `after-meal-short-menu-text2x.png`, their measurements, and the three `after-meal-*-workspace.json` files. Desktop 1440 × 900 and phone 390 × 844 editor and diary captures are included.

## Native preservation and actual controls

The original fixture contains 13 complete native rows: two exercises, one session, two blocks, five live sets, one retained deleted set, one food, and one meal. The baseline fresh login equals every original field, including metadata.

The final comparison preserves all 13 native IDs and all 23 references between records. Every original data field remains equal except the session's new recordedAt generated by the deliberate explicit Finish. The only other changes are expected revision/updatedAt fields for the edited last set, saved meal, and session. The original deleted-set tombstone is unchanged.

| Boundary | Complete result |
| --- | --- |
| Original fixture → baseline fresh login | All 13 rows equal |
| Candidate progress save → new sign-in | All 13 rows equal, including metadata |
| Progress sign-in → native backup download | All 13 rows equal |
| Explicit Finish → new sign-in | All 13 rows equal, including metadata |
| Finished sign-in → native backup download | All 13 rows equal |
| Original → final record relationships | All 23 references equal |

`complete-native-comparison.json` lists every expected field change and every relationship. Complete native snapshots, native .atlas downloads, all parsed native entries, and native manifests remain public. Existing backup framing was read directly; no new digest or integrity mechanism was added.

The full multilingual session title and note, squat and bench notes, complete meal note through MEAL-END-35, corrections, weights, repetitions, RPE, nutrient values/units, ingredients, and relationships are retained. The original meal record's native name remains 餐點; the original food remains 雨後豆腐飯 35.

Actual meal controls exercised: previous day and next day, existing date options, open meal, More, Cancel, reopen with complete draft retained, Discard → Cancel with draft retained, Discard → Confirm with original data restored, then Save via Enter. The saved meal retains its native ID and all original data. `meal-control-results.json`, `meal-cancel-reopened-complete-draft.json`, `final-date-options-controls.json`, and `after-meal-complete-native-record.json` contain the results.

## Genuine text enlargement

The existing Productive UI text-enlargement helper captured every connected HTMLElement's computed font size and numeric line-height together, including HTML, then applied exactly 2×. Native appearance was preserved. Measurements were observed after rendering settled.

The final notes/menu observation covers 475 connected elements, with no added elements or font, numeric line-height, or appearance mismatch. After reopening created new nodes, fresh complete captures were taken rather than treating the earlier snapshot as complete:

- `fresh-meal-tail-complete-text2x-observation.json`: 460 / 460 connected, added 0, all mismatches 0, complete and settled.
- `fresh-meal-confirmation-complete-text2x-observation.json`: 469 / 469 connected, added 0, all mismatches 0, complete and settled.

Both full per-element observations and actual screenshots are retained. The earlier incomplete observations remain in the evidence.

## Tests and retained failures

The final focused existing suite passes **43 / 43**:

```sh
node --experimental-transform-types --test tests/exercise-localization.test.ts tests/training-save-planned.test.ts tests/training-mobile-hierarchy.test.ts tests/native-route-records.test.ts
```

The four new progress regressions all fail against untouched baseline source and pass against the candidate. They exercise both batch and nonbatch persistence, real saved rows, stable progress intent, ordinary Save, and explicit Finish.

The initial candidate suite passed 41 / 43. Both failures also reproduce against untouched baseline. With parent authorization, the existing mobile assertions were updated to the current behavior:

| Original assumption | Preserved user behavior checked now |
| --- | --- |
| Toolbar settings was a calendar control named 日期與訓練目的 | Actual noteAction has its edit icon, accessible 當日筆記與訓練設定 name, original session row, and focusNote true |
| Delete icon was the only child | Trash icon is present with its existing text inside the collapsed More content |
| The last 760 px CSS block contained all mobile workspace rules | All matching mobile blocks are inspected; Save remains static, Coach remains static/flex and visible on input focus |
| Ordinary Save implicitly completed an all-recorded session | Existing batch writes persist the planned set before acknowledgement, retain the session, and show errors on failed persistence |

No usable-space or control condition was loosened. The original assertions are in source-before; exact changes are in source.patch. The first updated run passed 42 / 43 because the icon-and-text child structure was still asserted as one child; that failure is also retained. The final run passes 43 / 43.

TypeScript checking and the final Vite build pass. The final source patch applies cleanly to the private untouched baseline. The standard Productive UI repository check result is recorded in validation.

Preserved unsuccessful probes are indexed in `failures.json` and `validation/`: the initial missing-docs build, the baseline product failures, baseline mobile test failures, first and second candidate contract runs, the overly broad dialog selector, the premature date-value assertion, and the two incomplete post-reopen text observations. The fixes and successful follow-ups are linked there. The first build failure came from excluding required third-party notice docs during the private copy; copying those original docs resolved it. The existing Vite chunk-size advisory remains in both builds.

## Handoff boundary

The frozen frontend is `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-36/dist-frozen`. It is the final browser-verified build; production implementation files were unchanged after that build. Exact source lives in the sibling `source` directory. Original source, baseline build, both composition builds, original fixture, and verified final fixture remain separate.

All 11 current actual paths matched the captured original at sealing. Root should recheck those preconditions immediately before integration because the actual repository is concurrent. Root owns source integration and frontend deployment. This refinement needs no API, authentication, schema, or database change.
