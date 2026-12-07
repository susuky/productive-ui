# Morrow Press — independent cold review 194
## Phase 1 sealed
The product has excellent visual character and unusually complete native workspace/offline behavior, but a normal contact edit on imported original artwork corrupts the artwork reference and breaks the workspace after Save/reload. **Final score: 62.5/100. World-class gate: fail.**

This judgment was sealed before reading Productive UI Skill, any prior review, or any of the nine upstream repositories. The task is f9fc597e81464ffe894da9fbb1c1b4f0. Entry: docs/studies/morrow-press/refinement-1/index.html. The exact five loaded files are preserved in evidence/v08/morrow-cold-194/source-frozen/. Repository HEAD at registration: 7ce00d82026fb25b0d0c7f90f6d12115aa6a9324. Product source was not edited.

## Fixed scores
| Dimension | Weight | First impression score | Final score |
|---|---:|---:|---:|
| First impression | 10 | 4.5/5 | 4.5/5 |
| Task clarity | 10 | 4/5 | 3.5/5 |
| Visual craft | 15 | 4.5/5 | 4.5/5 |
| Daily operation | 20 | Unexercised | 2/5 |
| Responsive/accessibility | 15 | Unexercised | 4/5 |
| Native preservation/offline | 20 | Unexercised | 2/5 |
| Overall world-class quality | 10 | Unexercised | 2.5/5 |

The initial observed subset earned 31/35; no full initial score was fabricated for unexercised criteria. The fixed world-class threshold was ≥90/100, every dimension ≥4/5, and no unresolved destructive or task-blocking defect. The final weighted score follows the preregistered weights exactly.

## Original operator mission
Lantern Fold Print Studio / 燈摺印務 operated two original print jobs with independent IDs, clients, contacts, due dates, inks, papers, quantities, production states, full original SVG artwork and long Chinese/Japanese/Arabic/English notes. The complete original brief remains in operator-input.json. The native adaptation and both original SVG source files remain alongside every native download. The flat-print controls represented A5/two-sided stock and ink choices; booklet/bundling instructions remained verbatim in notes. Page imposition and binding were not scored as offered product features.

## Decisive product failure
1. Import operator-native-input.json through the visible native Import workspace flow.
2. Open the first job's Details. Its native art key is tide-original; the Artwork select is blank and offers only seed, repair, table and river.
3. Change only Contact from Iris Chen to Iris Chen / press coordinator.
4. Apply details. The dialog remains open. All native controls report valid; no actionable error is shown.
5. The exported pending job now contains contact = Iris Chen / press coordinator and art = an empty string.
6. Close the dialog, Save, reload. The workspace shows “Workspace could not open” and “Cannot read properties of undefined (reading 'replaceAll')”. The queue and job fields are blank.

This is a product data-reference mutation and loading failure, not a harness failure. The original SVG strings remain in the artworks object; the job's link to its original artwork is lost. The files native-after-blocked-details.json, native-failure-workspace-after-reload.json and failure-workspace-browser-state.json retain the complete failure state. Screenshots 16–18 show the contact edit and empty artwork selection; screenshot 22 shows the reload failure. An earlier native export restores the whole workspace exactly via offered Import; failure-recovery-result.json records that equality.

### Required repair
Populate Artwork from the workspace's actual artwork entries and retain the current original key when Contact, Client, Title or Email changes. Apply an edit atomically only after the resulting artwork reference can render. Preserve original art, pending text and IDs through the same contact-edit → Save → reload journey. This actual failing path is the acceptance test.

The failure screen also needs a useful next action in the existing workspace/error area and must stop presenting a blank editor as saved. The existing native import already provides a recovery capability; expose that route where the error is shown.

## Strong evidence
- The paper/plum palette, serif hierarchy and original-art stage produce a coherent, distinctive print-shop interface. Desktop states and dialogs retain this identity.
- Quantity Compare makes a real production decision: 280 copies cost $100.80; selecting 392 updates the estimate to $118.72, the press-sheet count and the queue. Draft → Ready updates immediately and survives Save/reload.
- Native Undo and Redo preserve exact multilingual note strings, line breaks, punctuation, Arabic text and emoji.
- First Save/reload preserves the entire expected native object. Two separate pending edits survive reload and switching jobs.
- An independent profile began at about:blank with cookies=[] and origins=[]. Native Import and subsequent native Export preserve the complete objects, ordered job array/IDs, pending edits, artwork keys and full original SVG strings. Equality was direct, without normalization or hashes.
- The whole prior browser was closed; its Browser connection became false. The owned local server was stopped; connection to port 24406 was refused and its thread was dead. A new persistent browser launched offline, initially about:blank with navigator.onLine=false, before its first app navigation. The service worker returned HTTP 200. Saved jobs, both pending edits, full art display and native export worked. A keyboard-activated Save changed quantity404→405; reload and export exactly matched the complete expected object. The other job's pending edit remained pending.
- Working 390-width navigation and original-art presentation were inspected. After native recovery from the contact-edit defect, 320×640 and 320×480 edits/Save/reload preserve notes and quantity; 1440×600 keeps the form scrollable and Save accessible.
- Keyboard Skip to job, logical form tab sequence, visible focus, Details opening with Enter and closing with Escape were exercised.
- Actual Chrome Page zoom 200% was selected through chrome://settings/appearance. Metrics were 1440×1000/DPR1 → 720×500/DPR2 with root font16px. Save/reload and notes passed.
- Strict text-only enlargement held viewport1440×1000, DPR1, root16px and sidebar240px fixed while quantity font20→40px and title30.24→60.48px. The initial filter text clipped vertically. Main edit/Save/reload remained usable. The runtime enlargement was a harness transformation; later regenerated queue nodes did not retain injected inline sizes, so the initial enlarged screenshot is the text-layout evidence.

## Other actionable observations
- The original-art entry route requires authoring native JSON. A novice needs an original file picker integrated into the existing Artwork control and accurate labels for imported artwork.
- Long pending-note comparison repeats the full old and new notes, with the unchanged text dominating the dialog. Keep exact content available while emphasizing changed paragraphs and the consequence near the decision.
- Filter and search controls need intrinsic height under 2× text; screenshot38 records the clipped initial status-filter text.
- After an import, a previous “Workspace exported” header message remains until reload. Update that existing status to the actual latest result.

## Evidence interpretation and harness record
The full originals, native outputs, failure states and decisive screenshots are retained. Two harness setup/locator errors occurred before the relevant mutation: Python local/global scoping while creating the independent profile, and an Artwork-label locator evaluated as if it were a select. Both are preserved in harness-errors.jsonl. The later menu click timeout occurred because the product left the Details dialog open after corrupting its draft; the report relies on native exported data and visible reload failure, not that timeout.

Screenshots23–27 were captured after the corrupt state had reached reload and are retained as failure consequences; they were not counted as working responsive passes. Clean working responsive evidence is29–32. The first enlargement run also doubled root-relative layout sizes; strict text evidence38–39 keeps root and geometry fixed. No source was changed to repair or improve the product.

## Phase 1 conclusion
The successful export/import and cold-offline paths are substantive strengths. Daily use with original client artwork currently contains a destructive ordinary-edit path. The product therefore does not meet the preregistered world-class novice-operator threshold. Later Skill/source reading may explain this implementation, but this score and observed failure remain sealed.
