# Training Atlas120 — bounded frontend refinement

## Frozen delivery

**Four frontend files are ready for root integration.** The final compiled candidate is `/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen`. At the final freeze (2026-12-06T22:35:23.946151+00:00), all four actual Atlas source files matched their retained preimages byte-for-byte. Root owns subsequent integration. [Source manifest](source-manifest.json), [minimal patch](source.patch), [integration entry](INTEGRATION.md), and [machine-readable results](results.json) identify the exact handoff.

The full primary evidence was frozen first. A subsequent root review found inconsistent scope in the new set-row CSS. That bounded correction has its own [follow-up patch](followup-scope.patch), [results](followup-results.json), matched native states and final passing build. The first frozen source, manifest, benchmark and compiled frontend remain in the initial-freeze locations.

## Original independent review remains frozen

Reviewer115 evaluated actual112 at **95/100, world-class Yes under its own preregistered rubric**. Its score, every criterion, deductions, pending states and original failures remain unchanged in [phase1-frozen.json](../atlas-cold-115/phase1-frozen.json) and [phase1.md](../atlas-cold-115/phase1.md). This builder assigns no replacement grade.

| Original dimension | Original score |
|---|---:|
| primary training workflows | 24/25 |
| information hierarchy and novice comprehension | 14/15 |
| responsive text readability and workspace | 17/20 |
| keyboard feedback recovery | 15/15 |
| data portability and offline reliability | 25/25 |

The original threshold remains at least 92/100, every dimension at least 80%, and all four hard gates passed. The exact original deduction objects and hard gates are copied without changes into [results.json](results.json).

## Changes tied to the four observations

| Frozen observation | Product decision and operated result | Evidence |
|---|---|---|
| Recent-only picker exposed only the already used squat; finding a different exercise required search. | Default to the existing complete catalog, retaining recent-first ordering. After a first squat, 40 choices rendered; different movements were immediately visible. The row was added while the search remained empty. Native recent filtering and search still worked. | [picker-operated-comparison.json](../../../../evidence/v08/atlas-evolution-120/picker-operated-comparison.json), [before-picker-after-first-movement.png](../../../../evidence/v08/atlas-evolution-120/before-picker-after-first-movement.png), [after-picker-after-first-movement.png](../../../../evidence/v08/atlas-evolution-120/after-picker-after-first-movement.png) |
| Session note appeared within the first exercise band on mobile. | Group title, date, note and session menu in one session header. Note shares the date line. Correct the existing relative-position rule by clearing its inherited 60px inset. Keep one note entry and the existing note form. | [inherited-offset-observation.json](../../../../evidence/v08/atlas-evolution-120/inherited-offset-observation.json), [before-session-320x568-2x.png](../../../../evidence/v08/atlas-evolution-120/before-session-320x568-2x.png), [after-session-320x568-2x.png](../../../../evidence/v08/atlas-evolution-120/after-session-320x568-2x.png) |
| Small/short 2× views spent the initial workspace on heading/metadata/navigation; RPE wrapped below weight/reps. | Use restrained mobile title hierarchy; move previous-date text into its existing history disclosure; retain all navigation controls while reducing its padding. For weight/reps rows, use the set-number gutter for the existing row action and align the three real value controls on one baseline. | [Matched benchmarks](benchmarks.json), [after-session-390x480-2x.png](../../../../evidence/v08/atlas-evolution-120/after-session-390x480-2x.png) |
| Expanded full title at 320×568 and 2× occupied five lines. | Keep native expansion/collapse, complete text and 44px back/toggle targets. Let the full heading wrap around those targets and then use the full width. The authored Session B title occupies three lines; the first complete value row ends at 499.98px, above the navigation. | [before-expanded-title-320x568-2x.png](../../../../evidence/v08/atlas-evolution-120/before-expanded-title-320x568-2x.png), [after-expanded-title-320x568-2x.png](../../../../evidence/v08/atlas-evolution-120/after-expanded-title-320x568-2x.png), [expanded-title-final-measurement.json](../../../../evidence/v08/atlas-evolution-120/expanded-title-final-measurement.json) |

The note placement observation remains an inference from layout; it was not rewritten as a measured user error. Recovery remains reachable inside the existing session menu and was opened natively: [recovery-native-menu.json](../../../../evidence/v08/atlas-evolution-120/recovery-native-menu.json).

## Matched workspace measurements

These values come from native imported Session A, with the same authored values and operated states. “Value bottom” is the lowest bottom edge among the first weight/repetition/RPE controls. “Bottom spread” measures how far their bottom edges diverge. Full raw bounds and screenshots remain in the evidence directory.

| Viewport | Text | First value bottom, before → after (px) | Value bottom spread, before → after (px) |
|---|---|---:|---:|
| 1440×960 | normal | 316.97 → 317.01 | 0.00 → 0.00 |
| 1440×960 | 2x | 523.19 → 523.19 | 3.11 → 3.11 |
| 390×844 | normal | 359.39 → 388.89 | 0.00 → 0.00 |
| 390×844 | 2x | 534.92 → 416.80 | 109.09 → 0.00 |
| 320×568 | normal | 331.39 → 355.30 | 0.00 → 0.00 |
| 320×568 | 2x | 573.33 → 406.39 | 109.09 → 0.00 |
| 390×480 | normal | 323.39 → 355.30 | 0.00 → 0.00 |
| 390×480 | 2x | 484.69 → 383.20 | 109.09 → 0.00 |

The expanded full Session B title case moved the first value bottom **844.67 → 499.98px** and its spread **109.09 → 0px**.

The normal mobile rows use about **24–32px more initial height** to keep separate action targets and the three value fields together. The true 2× cases gain about **101–167px** at the two constrained viewports. Desktop geometry is effectively unchanged. This tradeoff is retained in the benchmark.

All four required viewports were measured normally and at true non-root 2×: 1440×960, 390×844, 320×568 and 390×480. Root font remains **16px**, zoom **1**; enlarged states report **zero font mismatches and zero finite numeric line-height mismatches**. Weight and repetition inputs are **32px** with **51.2px** numeric line height at 2×. RPE remains a native select with **32px** font, **appearance auto**, and **line-height normal**. Its numeric line height and numeric doubling ratio remain unknown.

The title hierarchy changes only the mobile heading to 18px normally / 36px at 2×. Required controls, complete title text and complete notes remain available. Final primary screenshots were inspected individually.

## Native complete-data continuity

The canonical input is reviewer115's complete native-original.atlas, retained byte-for-byte at [native-original.atlas](../../../../evidence/v08/atlas-evolution-120/native-original.atlas). It contains two sessions, two exercises, four blocks, ten sets, one plan and one plan version: **20 records**. The exact multilingual notes remain **1,923 and 1,152 characters**.

| Native stage | Owner |
|---|---|
| Reviewer115 original | `770be7a1-58e8-448f-8765-b44c52020c7a` |
| Atlas120 main native import/export | `44898805-ff97-43cd-90a5-748947e1739e` |
| Independent fresh runtime/profile native import/re-export | `e777b050-f492-496b-8614-84f173710520` |

The original → main, main → fresh and original → fresh comparisons recursively cover **every complete record and envelope field**. IDs in stream order, nested relationships, positions, full authored strings and **all 60 record timestamp fields** match. The record differences are exactly the 20 top-level userId remaps in each comparison; the stream owner makes the same remap.

Envelope difference counts are **7, 6 and 7**, respectively. Every exact field/value is enumerated in [native-differences.md](native-differences.md) and the underlying complete JSON arrays: [native-original-to-main.json](../../../../evidence/v08/atlas-evolution-120/native-original-to-main.json), [native-main-to-fresh.json](../../../../evidence/v08/atlas-evolution-120/native-main-to-fresh.json), [native-original-to-fresh.json](../../../../evidence/v08/atlas-evolution-120/native-original-to-fresh.json).

Fresh native UI readback separately opened both entire notes and read all ten weight/repetition/RPE triples: [native-fresh-ui-full-content.json](../../../../evidence/v08/atlas-evolution-120/native-fresh-ui-full-content.json). Each import completed at the visible native message “已還原 20 筆紀錄。”; each primary native export was downloaded after its visible completed state.

### Real edit, undo, redo, save and reload

At character 738 of the 1,923-character Session A note, native keyboard input inserted **【120 keyboard edit: 回看中段。】**. Undo restored the entire original; Redo restored the entire edited value. Native Save, reopening and page reload retained the complete edited string. A second native middle deletion and Save/Reload restored the exact complete original.

At 390×480 true 2×, the 32px textarea reached its final character and the enabled 28px Save button ended at y=465px; its center hit the button. Evidence: [notes-keyboard-edit.json](../../../../evidence/v08/atlas-evolution-120/notes-keyboard-edit.json), [note-end-save-390x480-2x.png](../../../../evidence/v08/atlas-evolution-120/note-end-save-390x480-2x.png).

The native RPE keyboard check left an actual pending same-value edit. The completed session still displayed “已記錄”; the later native Save removed that pending action, and reload retained the original values. Evidence: [ongoing-edit-completed-save.json](../../../../evidence/v08/atlas-evolution-120/ongoing-edit-completed-save.json).

A subsequent native backup enumerates exactly four intended record metadata changes after those saves:

| Field | Before | After |
|---|---|---|
| `records[2].revision` | `3` | `5` |
| `records[2].updatedAt` | `2026-12-06T21:16:06.715Z` | `2026-12-06T22:07:48.711Z` |
| `records[8].revision` | `2` | `3` |
| `records[8].updatedAt` | `2026-12-06T21:18:47.686Z` | `2026-12-06T22:13:59.564Z` |

All record content, IDs, order and relationships are otherwise unchanged. The subsequent backup uses the product's existing incremental envelope, including its parent; its eight envelope differences are listed in the complete difference report. The pristine primary full-export/fresh-import chain above preserves all 60 original timestamps.

### Whole-browser and runtime closure, then offline first navigation

Both main/fresh browsers closed. Both runtimes exited 0; ports 24232 and 24233 were closed. A new browser launched with offline mode configured before its initial about:blank page navigated. Its first session navigation was offline, service-worker-controlled, and both ports remained closed. Native UI then read both complete notes and all ten triples again, exactly.

Evidence: [whole-browser-runtime-offline-restart.json](../../../../evidence/v08/atlas-evolution-120/whole-browser-runtime-offline-restart.json), [whole-restart-offline-full-content.json](../../../../evidence/v08/atlas-evolution-120/whole-restart-offline-full-content.json), [whole-restart-offline-first-navigation.png](../../../../evidence/v08/atlas-evolution-120/whole-restart-offline-first-navigation.png).

## Bounded selector-scope follow-up

The initial new row selector excluded seconds/meters, while several later child rules lacked the same exclusion. The source explicitly preserves historical metrics after a mode change, so the combination is reachable.

Through the native picker, the isolated follow-up runtime replaced a recorded row with a custom weighted-time exercise, accepted the native context-change confirmation, retained the historical repetitions, entered 30 seconds, and saved. Its native backup contains 21 records and was imported into a new owned runtime/profile. This separate fixture is [followup-native-mixed-fixture.atlas](../../../../evidence/v08/atlas-evolution-120/followup-native-mixed-fixture.atlas).

All newly added row, child, input-minimum and label rules now use the identical weight-plus-reps **and no seconds/meters** predicate. The original weight/reps row retains its three aligned values. The mixed row uses the existing flex layout and exposes all four real value controls. All value controls fit horizontally at 320×568 true 2×. Native pointer/Tab navigation reached weight, time, repetitions and RPE; Save/Reload retained **35 / 30 / 12 / 7** exactly.

The initial paired profiles had 273px and 288px content columns. Their complete raw measurements are retained; exact full-width equivalence is not claimed. The regular row's values, font sizes, numeric line heights, relative value bottoms and alignment match. A later supplementary animation wait was cancelled after the keyboard/save/reload result had already been saved. The same managed driver continued.

Evidence: [followup-results.json](followup-results.json), [followup-after-targeted-layout.json](../../../../evidence/v08/atlas-evolution-120/followup-after-targeted-layout.json), [followup-after-mixed-weight-time-reps-320x568-2x.png](../../../../evidence/v08/atlas-evolution-120/followup-after-mixed-weight-time-reps-320x568-2x.png), [followup-native-keyboard-save-reload.json](../../../../evidence/v08/atlas-evolution-120/followup-native-keyboard-save-reload.json).

The full primary matrix and continuity are the initial freeze's results; the final CSS-only scope correction received the targeted follow-up above. Their original data and original conclusions remain intact.

## Validation and closure

- Initial final candidate: typecheck exit 0 (26.536s), build exit 0 (9.767s).
- Follow-up candidate: typecheck exit 0 (20.829s), build exit 0 (8.006s).
- Productive project gate: python3 scripts/check.py, exit 0; final document pass recorded separately.
- Direct byte equality for all four actual source files passed at the final freeze, before root integration.
- Owned main, fresh and follow-up runtime/browser profiles were removed after completion. Ports 24232/24233 are closed; root df-h reports **76%**, below 80%.
- The source snapshots and frozen builds share the existing heavy media/dependencies; no full-repository/media/dependency copy was made.

The original reviewer115 failures remain untouched. Atlas120 also preserves its setup/locator/input-limit errors, initial missing-docs build failure, first candidate's title and positioning failures, premature download of an old completed backup row, and follow-up diagnostic/animation errors. The premature export was corrected by waiting for the same already-created native job, with no repeated export creation. [failure-index.json](failure-index.json) and raw artifacts retain these observations.

The final neutral launcher is [start-thin-runtime.py](start-thin-runtime.py). [replay-candidate.py](replay-candidate.py) assembles the executed native helper sequence into a fresh-workspace replay; its syntax is checked. [INTEGRATION.md](INTEGRATION.md) gives the exact four-file handoff and invocation.
