# Ordinary-use refinement 37

Coffee 17, pottery 12 and Workspace 33 implement the concrete findings from the sealed ordinary review 36. Original first observations, imperfect candidate 01 and unsuccessful harness attempts remain in the evidence.

## Operated improvements

| Application | Original observation | Final observed behavior |
| --- | --- | --- |
| Coffee | The curly apostrophe borrowed a wide CJK glyph; the full authored note preceded the recipe; utilities used an ellipsis | An available Latin serif precedes the CJK fallback. Data has a visible label. Recipe uses the existing action row and directly focuses its complete section |
| Pottery | Attendance rerender and returning to a course collapsed open notes | The course and learner note disclosures retain their open state in the existing view |
| Pottery | Six-person desktop roster ended below 900 px | Existing row actions share one line when the actual container is wide; genuine enlarged text keeps the existing responsive card layout |
| Workspace | New inherited Preview and hid the body editor | New opens an editable body and retains the previous document's reading position |
| Workspace | Preview at the beginning cropped the title | Beginning-of-document preview starts at scrollTop 0; a previously read middle position is retained |

At 1440 × 900 the sixth pottery row moves from y839.672, height103 to y629.672, height61. Course and learner notes remain open after attendance, Undo and leaving/returning. The original 7 classes and 25 people remain complete.

Coffee's final 360 × 640 genuinely enlarged recipe starts at y12.375 after the existing-row action, compared with the first candidate's y605.781 before its animated scroll settled. The final action is immediate. All 8 original notes remain complete. The first candidate source and screenshots are preserved.

Workspace's initial preview changes from scrollTop78 with the title above its visible region to scrollTop0 with the full title. New changes from a hidden body in Write mode to a visible body with Preview available. The complete original 2 conversations, 3 replies, 2 notes and 8 activities survive; the deliberate new note and its activity are retained. A second original 6,532-character document remains complete after an older tab reload, and its preview returns to the exact 2,100 px reading position.

## Native downloads and fresh restore

Each final native export was imported through the real file chooser into a new empty browser context, reloaded, and exported again.

| App | Complete native records after fresh restore | Field differences inside records |
| --- | --- | ---: |
| Coffee | 8 notes | 0 |
| Pottery | 7 classes, 25 people | 0 |
| Workspace | 3 documents, 2 conversations, 9 activities, original replies and relations | 0 |

The complete export-envelope comparison retains the changed export/import timestamp. No field was removed from those comparisons. The final-native-replay directory under evidence/v08/ordinary-refinement-37 contains every original record and comparison.

The coffee first installation also loaded offline with all eight authored records and the exact versioned CSS/JS precache entries.

## Evidence and validation

- attempt-1: original matched coffee run; unsuccessful pottery/workspace control locators.
- attempt-2: complete matched pottery run; original hidden-sidebar locator failure.
- attempt-3: complete matched Workspace run and coffee's corrected glyph/instant-navigation candidate.
- final-native-replay: all three actual downloads, fresh-context restores, complete comparisons and coffee offline capture.
- reading-and-multitab: complete native before/after and original middle-reading screenshots.
- required-demo-gate: original 21/23 harness result. Its two landing checks were pointed at the frozen study's intentional redirect instead of the public Productive UI homepage; all operated Workspace checks passed.
- Exact source changes: [source.patch](source.patch), [changed-paths.json](changed-paths.json), source-before and source-after.
- Fresh reviewer operations: [NEUTRAL-OPERATIONS.md](NEUTRAL-OPERATIONS.md).

The unchanged required public-site gate was rerun against the actual integrated homepage: 23/23 passed. The complete original 21/23 redirect-target result remains alongside that successful integrated run. Independent review 36 remains sealed against its original inputs and its original 94/91/89 scores.
