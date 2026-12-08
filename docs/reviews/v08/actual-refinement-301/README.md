# Training Atlas 301

[Open the matched comparison](index.html) · [Design decisions](DESIGN-NOTES.md) · [Review entry](REVIEWER-START.md)

## What changed

The workout editor now places exercise identity beside a readable set ledger. Previous values remain next to current weight, repetitions and RPE. Today previews the actual exercises and current set values, and the continuation action stays prominent. Long titles expand with the keyboard; complete workout notes use the existing More menu on narrow screens.

Seven source files are frozen under [source/after](source/after/). Their five existing baseline counterparts are under [source/before](source/before/); two stylesheets are new. [The patch](source-changes.patch) and [source inventory](source-freeze.json) identify the actual changes. Both the type check and the final private build completed with exit code 0.

All implementation and execution used owned candidate copies. The formal Training Atlas and Kanso repositories were read-only throughout this cohort.

## Paired visual measurements

The starting workspace was imported through the application's native full-backup interface into a genuinely empty profile and database: 108 records, three original attachments and one unfinished plan-form draft. Its full data, draft fields and entries, and original media bytes were compared before the baseline was captured.

The gallery contains **26 matched pairs / 52 original PNGs** across Today and Workout:

| Condition | Viewports |
| --- | --- |
| Normal text | 1440×900, 390×844, 320×568 |
| Computed text and input sizes doubled; root fixed | Same three |
| Root and computed text sizes doubled | Same three |
| Doubled text plus line, letter, word and paragraph spacing | Same three |
| Native Chrome 200% zoom | 1440×1000 physical; 720×500 CSS; DPR 2 |

Each enlarged-text measurement records the computed sizes. All 26 final captured conditions have no horizontal page overflow.

The first editable weight field moved as follows; the gallery includes every condition, including downward movement.

| Workout condition | Before Y | After Y | Change |
| --- | ---: | ---: | ---: |
| Desktop 1440, normal | 338.0 px | 241.5 px | −96.5 px |
| Desktop 1440, fixed-root text 200% | 481.0 px | 423.9 px | −57.1 px |
| 320, fixed-root text 200% | 749.9 px | 559.8 px | −190.2 px |
| 390, normal | 324.9 px | 336.5 px | +11.6 px |
| 320, normal | 331.2 px | 336.5 px | +5.3 px |
| Native Chrome 200% | 303.5 px | 334.5 px | +31.0 px |

The paired captures use spacing-third. The frozen menu-fourth build adds the opened-menu anchoring correction; the closed-menu layouts in these pairs are unchanged. The corrected opened-menu state was tested separately at 320×568 with enlarged text.

Evidence: [baseline parity](../../../../evidence/v08/actual-refinement-301/baseline-native-original-parity.json), [full geometry](../../../../evidence/v08/actual-refinement-301/layout-comparison.json), [final build](../../../../evidence/v08/actual-refinement-301/build-menu-fourth-results.json).

## Native work and continuity

These checks use the actual UI and actual completed Chrome downloads. Each download's completed event, native file path and read-back byte count are retained in the operation log.

1. Opened the original pending workout; changed its first planned weight from 62.5 to 65 kg and saved it through the UI. Reload retained the value while the set remained planned.
2. Exercised keyboard Undo and Redo on the second set, restored its original value, then recorded the first set with a trusted touch event. Reload retained one recorded set out of six.
3. Expanded the complete title with the keyboard and opened the original 1,433-character note from More at 320 px.
4. Downloaded all three original media items through their native inventory controls, directly compared their bytes, and opened the downloaded files in Chrome at 1200×800.
5. Created a native working backup: 108 records, three media items, the complete original plan draft and the working training draft.
6. Closed the entire Chrome process and the owned server, observed process exits and refused connections, then launched a new Chrome default context offline before its first application navigation.
7. The application loaded from its service worker with HTTP 200. The raw online flag was false before navigation and true afterward; both raw observations are retained. A unique no-store request with service-worker bypass failed while the server remained closed.
8. In that cold offline state, the edited workout was readable, all three original files downloaded with exact original bytes, and the native backup exported successfully.
9. Restored that actual offline download into a new, previously absent browser profile and database through the native login/import flow. All 108 records, both draft collections and all original media compared exactly after owner remapping.
10. In the restored workspace, created a new complete workout with four exercises and ten recorded sets. Every weight, repetition count and RPE was entered through its actual control. Added a 1,159-character note, finished the workout, attached an original image and reloaded.
11. Exported the resulting complete workspace: 125 records and four media items. Every original business value remained unchanged from the first restored workspace. The original unfinished plan and working draft both remained.
12. Restored that actual download into a second new, previously absent profile and database. The final native export has **125 matching records, no business or envelope differences, both matching draft collections, and four matching media items**.
13. Read all ten new sets and the complete note back from the restored UI. Downloaded the new workout attachment through its native control, compared its original bytes and opened the actual downloaded image in Chrome.

The only deliberate original-record change in this journey is the first pending squat set: 62.5→65 kg and planned→completed. The original note and all other original business values remain intact.

### Evidence entry points

| Result | Evidence |
| --- | --- |
| Original data versus intentional working edit | [native-working-original-comparison.json](../../../../evidence/v08/actual-refinement-301/native-working-original-comparison.json) |
| Whole-process cold navigation and network observations | [cold-offline-navigation.json](../../../../evidence/v08/actual-refinement-301/cold-offline-navigation.json) |
| Online versus cold offline full backup | [cold-native-comparison.json](../../../../evidence/v08/actual-refinement-301/cold-native-comparison.json) |
| First empty restoration, every business field and draft | [first-empty-full-business-comparison.json](../../../../evidence/v08/actual-refinement-301/first-empty-full-business-comparison.json) |
| New work preserves all original records | [new-work-original-continuity.json](../../../../evidence/v08/actual-refinement-301/new-work-original-continuity.json) |
| Second empty restoration, all 125 records | [second-empty-full-business-comparison.json](../../../../evidence/v08/actual-refinement-301/second-empty-full-business-comparison.json) |
| Native UI read-back of new work and original attachment | [second-restore-native-ui-readback.json](../../../../evidence/v08/actual-refinement-301/second-restore-native-ui-readback.json) |
| Actual commands, first failures and native download events | [operations.jsonl](../../../../evidence/v08/actual-refinement-301/operations.jsonl) |

[compare-native-business.py](compare-native-business.py) reads the native archives using [read-native-atlas.py](read-native-atlas.py). It compares business content, whitespace, arrays, units and entry order directly. Only native owner IDs and the owner component of draft keys are normalized when comparing separate users.

## First failures retained

The original 320-pixel enlarged-text More menu positioned its notes action off screen. That is a product defect, corrected in menu-fourth and retested with an actual click.

Earlier enlarged-spacing captures exposed narrow timeline actions and the Add exercises button overflowing. Their original screenshots and geometry remain alongside the corrected captures.

The collection log also retains three locator/timing corrections: a localized restore button changed language after successful restoration; the first backup collector waited for a server-history row although Create backup had already downloaded the file; and the post-Finish collector attempted to open More while the app was returning to the list. The corrected flows observed the actual state, used the completed native file, or reopened the finished record. The first cold collector used an incorrect input name; its corrected whole-Chrome cold run uses the observed accessible name.

No score is assigned by this implementation report. Independent review starts from the frozen source and original native input.
