# Atlas evolution 104 — six targeted UX fixes

Builder 104 is ready for root integration. Candidate 3 builds successfully and fixes the six issues recorded by reviewer 100. The original phase 1 score of 92.75/100, its deductions, and both frozen reviewer reports remain unchanged.

## Scope and inputs

The source preimages come from the current frontend at /home/nvidia/ping/training-atlas. Runtime comparisons use the frozen baseline at /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-96/dist-frozen. All authored files are inside the three 104 directories.

The native fixture is reviewer 100's own native-final-source.atlas. It contains 12 records: two exercises, one completed session, two blocks, five sets, one body journal, and one nutrition record. Its training note contains 4,025 characters. Both baseline and candidate import that archive through the product into separate empty owners and browser profiles.

The patch changes six frontend files:

| File | Change |
| --- | --- |
| apps/web/src/components/TodayOverview.tsx | Use recorded event time; add a real next workout action; make completed titles expandable. |
| apps/web/src/components/TodayOverview.css | Keep next/view actions together and reduce completed card height. |
| apps/web/src/pages/Overview.tsx | Keep today's sessions out of the second recent-training list. |
| apps/web/src/components/SetLogger.tsx | Make recorded-set labels explicit and make completed-session collapse actually hide recorded rows. |
| apps/web/src/components/SetLogger.css | Align metric cells at their bottom edge when labels wrap. |
| apps/web/src/pages/Training.css | Keep the note and recorded-set action words visible on phones. |

Actual application source, backend, databases, configuration, and git were not modified. Root owns integration and deployment.

## Six fixes and actual comparisons

### 1. Today uses the time of the recorded event

Baseline reproduction: import the fixture, open its session, insert text in the middle of the note, save, reload, and return to Today. The timeline changed the session's displayed time from 2:03 to 2:46 although its recordedAt remained 2026-12-06T17:55:00.237Z.

Candidate reproduction uses the same fixture, insertion position, and text. The displayed time remains 1:55 before and after the edit. The timeline order is unchanged. Session time resolves from recordedAt, then startAt, then createdAt; other event types use occurredAt, startAt, then createdAt. Rendering and sorting use the same function.

After creating a second session, a further note edit and restoration on the older session also preserve all four timeline times and their order. The newer session remains the completed card's title.

Evidence: baseline-note-flow.json, candidate-final-note-flow.json, and candidate-final-chronology-after-second-session.json.

### 2. Completion leads to the next real workout

The baseline completed card has no next workout action. The candidate places 新增訓練 and 查看 in the existing action area.

The actual native journey was Today → 新增訓練 → blank recovery session → existing custom exercise → two sets → contextual note → 完成訓練 → saved history → reload → reopen. The new session is 夜間補強・技術與肩胛 / Evening technique. Its sets are 15 kg × 12 @ RPE 6 and 17.5 kg × 10 @ RPE 6.5, with the custom exercise's per-hand weight mode retained. Both sets, completed state, and the multilingual note match after reload. Today continues to offer another new workout.

Evidence: candidate-final-next-session.json and native-new-session-comparison.json.

### 3. Completed work uses less space and repeats less

With the same single-session fixture, the full session name occurs three times in the baseline main content and twice in the candidate. The timeline retains chronology; the second recent-training list retains other dates.

| Viewport | Normal baseline → candidate height | True2x baseline → candidate height |
| --- | ---: | ---: |
| 1440 × 960 | 195.59 → 156.39 px | 332.50 → 286.00 px |
| 390 × 844 | 235.03 → 213.39 px | 436.98 → 313.58 px |
| 320 × 568 | 235.03 → 213.39 px | 436.98 → 313.58 px |
| 390 × 480 | 235.03 → 213.39 px | 436.98 → 313.58 px |

At 390 × 480 true2x, the two actions begin at y=299.97 and end at y=361.17. The previous view action began at y=421.38. The shortened card saves 123.41 px in this state.

The compact title uses native details/summary. In a separate 320 × 568 true2x interaction, its title expands from a 97.19 px box to 194.38 px and exposes the complete authored name. The original text remains intact.

Evidence: baseline-home-matrix.json, candidate-final-home-matrix.json, and candidate-final-offline-title-and-records.json.

### 4. Wrapped kg labels no longer offset entered values

At 320 × 568 true2x, the baseline weight inputs sit 33.59 px below the corresponding reps inputs in every one of the five sets. The candidate's difference is 0 px for all five. The longer weight labels can wrap while the input values share a baseline.

The preserved values are 60×8@7, 62.5×6@8, 65×5@8.5, 17.5×10@6.5, and 20×8@7.5. Text, number, and native select controls remain the product's existing inputs.

Evidence: baseline-training-320-2x.json and candidate-final-training-320-2x.json.

### 5. Notes have a visible phone entry

The original small-screen command bar hides the note word. The candidate displays 筆記 beside the existing icon in that bar, without adding a description row.

A full note workflow was completed at each of the four dimensions in both normal and true2x conditions: native typing, Undo, Redo, Save, full page reload, and exact full-text comparison. All eight workflows passed. Temporary viewport suffixes were removed through the native UI after each case.

The matched baseline/candidate middle-edit test moves the caret with native keys to position 2,016 and inserts 27 multilingual characters. Both native Undo and Redo return the exact expected text, and the saved note is exactly 4,052 characters after reload.

Evidence: candidate-final-note-matrix.json, the eight per-case note JSON files, and candidate-final-note-save-390x480-2x.png.

### 6. Recorded-set controls state and perform their action

The candidate shows 收合 or 查看 beside the existing count and gives the button a matching accessible label.

An additional actual baseline defect was found in this control: clicking the completed session's toggle changed aria-expanded from true to false, but all three bench rows remained visible. The candidate changes visible rows from 3 to 0 to 3 across collapse and reopen. Its new-session journey also preserves the newly recorded row and native set input flow.

Evidence: baseline-completed-toggle.json and candidate-final-completed-toggle.json.

## Data preservation

The product created and downloaded the final native archive, candidate-final.atlas: 39,124 bytes and 16 records.

All 12 source IDs and their relative export order are preserved. All 987 scalar values in their data payloads match the expected fixture, including every nested value, order field, relationship, body journal, nutrition entry, and the complete note. The single intentional payload difference is the 27-character middle insertion in the original session note. Stable record metadata (id, kind, createdAt, deletedAt) matches exactly.

The complete native metadata differences are listed per record in native-payload-comparison.json:

- userId remaps from the source test owner to each empty import owner.
- The original session revision changes from 4 to 5 in baseline and from 4 to 23 in candidate after the explicitly performed native note saves.
- Only that original session's updatedAt advances. Candidate's final value is 2026-12-06T19:07:20.312Z.
- The original recordedAt stays 2026-12-06T17:55:00.237Z.
- The native backup envelope records its own owner, creation time, and snapshot metadata.

The four added records are one session, one block, and two sets. Fifteen checks cover the new session ID, title, purpose, note, completion, the custom exercise relationship, per-hand mode, ordered set IDs, values, positions, statuses, and all block/session/exercise links. All pass. Full native records are retained in the JSON export, rather than a selected subset of fields.

## Browser closure and offline read

After closing the entire browser and stopping the owned runtime, the same profile was reopened with offline mode enabled before its first navigation. navigator.onLine was false, and the server remained stopped.

The offline UI opened Today, expanded the complete new session title through native summary interaction, opened the original session and its full 4,052-character note, exposed all five original set values, and opened the new session note. Both notes matched exactly.

Evidence: candidate-final-offline-title-and-records.json.

## Text enlargement and retained failures

The test scales every non-root Element, including SVG, through constructed CSSStyleSheet objects assigned to adoptedStyleSheets. It does not insert style elements or attributes that would disturb DOM observers. Root font remains 16px, zoom remains 1, and computed native appearance is compared before and after. Raw computed values and all measurement rows are retained.

All 1,517 non-root element observations in the candidate's four enlarged home cases pass the numerical font and line-height ratio checks. The eight home cases have no text extending horizontally beyond the viewport.

The strict all-elements line-height gate remains false in the training and note contexts: the same five native RPE SELECT elements report computed line-height=normal in both versions. Their font size changes from 16 to 32 px, their appearance remains auto, and their baseline boxes remain unchanged during normalization. Their numerical line-height ratios are unavailable and remain failures in the JSON. No custom replacement select was introduced.

The initial candidate's desktop action wrapped and increased its card height to 247.59 px. Its original measurements and screenshots are preserved under the candidate- prefix. Candidate 3 resolves that regression to 156.39 px.

Harness failures are also retained. These include an overly broad initial CSS replacement assertion, an incorrect restore-button name, waiting for a first set before clicking the native Add set action, and waiting for completion in the editor when the native flow navigates to saved history. A timeline sample taken before route rendering completed returned zero rows; the raw failed sample is preserved in candidate-final-chronology-initial-route-race.json. The settled read waits for the actual four timeline rows and matches their original times and order.

See original-harness-failures.json and browser-events.jsonl for the original observations.

## Delivery package

- source.patch: the six-file unified source patch.
- preimages/: complete original contents of all six changed files.
- manifest.json: source and artifact paths, scope, and validation status.
- results.json: structured outcomes, measurements, evidence references, and retained gate failures.
- .artifacts/atlas-evolution-104/source/: thin staging tree used to produce the candidate.
- .artifacts/atlas-evolution-104/dist-frozen/: the built candidate used for every final test.
- evidence/v08/atlas-evolution-104/: native archives, full export payloads, raw measurements, logs, and real browser screenshots.

The final Vite build exited 0 in 7.53 seconds; its complete log is build-candidate3.log. Staging reuses the existing dependency directory, packages, and third-party notices through symlinks. The frozen dist's unchanged exercise-media path also points to the existing static media directory, avoiding a repository or media copy.

The six full preimages and apply-candidate.py can reconstruct this staged patch inside 104. Root can integrate source.patch into the actual frontend and run the target project's build.

## Representative screenshots

| State | Baseline | Candidate |
| --- | --- | --- |
| Desktop, normal | [1440 × 960](../../../../evidence/v08/atlas-evolution-104/baseline-1440x960-normal-home.png) | [1440 × 960](../../../../evidence/v08/atlas-evolution-104/candidate-final-1440x960-normal-home.png) |
| Phone, normal | [390 × 844](../../../../evidence/v08/atlas-evolution-104/baseline-390x844-normal-home.png) | [390 × 844](../../../../evidence/v08/atlas-evolution-104/candidate-final-390x844-normal-home.png) |
| Short phone, true2x | [390 × 480](../../../../evidence/v08/atlas-evolution-104/baseline-390x480-2x-home.png) | [390 × 480](../../../../evidence/v08/atlas-evolution-104/candidate-final-390x480-2x-home.png) |
| Weight/reps alignment, true2x | [320 × 568](../../../../evidence/v08/atlas-evolution-104/baseline-training-320-2x-values.png) | [320 × 568](../../../../evidence/v08/atlas-evolution-104/candidate-final-training-320-2x-values.png) |

Additional evidence includes the real 390 × 480 true2x Save dialog, the completed second session, and the offline expanded title.

## Resource cleanup

All three owned runtimes and all three owned browser profiles were removed after verification. Ports 24204 and 24205 are free. The browser driver exited 0. Native archives and all key evidence remain. Root filesystem usage was 71.94% after cleanup, below the required 80%. Shared port 19544 and other agents' processes were left untouched.
