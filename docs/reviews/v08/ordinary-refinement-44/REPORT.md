# Ordinary refinement 44 — frozen candidate handoff

## Outcome

Coffee 19, Pottery 14, and MANRI refinement 1 are ready for integration. The five authorized changes are implemented in isolated candidate copies. The final standalone replay passed **50 of 50 checks**, including the same original inputs, desktop and phone layouts, actual 200% text enlargement, failed saves with recovery, neighboring options, and complete native export → fresh browser import → browser shutdown → reopen → export comparisons.

Candidate source was frozen at **2026-12-06 05:55:57.696 UTC**. The final source patch contains changes to **10 text files**. The implementation did not write to the original frozen targets, canonical apps, or another agent's files, and did not stage or commit repository changes.

The original UI scores and the second-phase skill assessment remain in the separate sealed review. This implementation phase assigns no replacement scores. A new independent reviewer can evaluate the integrated candidates.

## Integration map

All paths are relative to `/home/nvidia/ping/productive-ui`.

| Product | Complete frozen candidate | New frozen public target | Canonical publication |
|---|---|---|---|
| Coffee 19 | `.artifacts/ordinary-refinement-44/candidate/coffee/` | `docs/studies/current-input/new-product/refinement-19/app/` | `docs/apps/coffee-notes/` |
| Pottery 14 | `.artifacts/ordinary-refinement-44/candidate/pottery/` | `docs/studies/plain-brief-pottery/refinement-14/app/` | Use the new refinement-14 route as the current entry; the existing pottery catalog uses refinement routes. |
| MANRI refinement 1 | `.artifacts/ordinary-refinement-44/candidate/photo/` | `docs/studies/plain-brief-photography/refinement-1/` | `docs/studies/plain-brief-photography/` |

The corresponding before copies are in `.artifacts/ordinary-refinement-44/baseline/{coffee,pottery,photo}/`.

The machine-readable handoff is [integration-map.json](integration-map.json), [canonical-mapping.json](canonical-mapping.json), and [source-freeze.json](source-freeze.json). The exact final unified diff is [changes.patch](changes.patch). Its labels use the new frozen public target paths. Copying each complete candidate directory is the direct integration operation; the patch explains every changed source line.

The first implementation script, `apply-changes.mjs`, preserves the initial candidate, including the first photo grid attempt. **The final candidate directories and changes.patch contain the subsequent two-column correction.** The final replay command below operates the frozen candidate directories.

## Five changes and their observed effects

| Change | Before | Frozen candidate | Evidence |
|---|---|---|---|
| Coffee: long tasting note displaced bean identity and favorite | At 320 × 568, bean metadata started at y = 4248.38 px; favorite at y = 2576.55 px. | Metadata starts at y = 168.38 px; favorite at y = 351.13 px. The complete tasting note follows these controls. | `baseline-coffee-short320.jpg`, `candidate-coffee-short320.jpg`, corresponding layout JSON |
| Pottery: long-note editor had little reading context | The original textarea was 94 px high at normal text and 166 px at 200%. Long content required its own nested scroll. | Native content sizing lets the existing dialog body carry the long note. At 390 × 844 / 200%, the measured visible editing intersection was 632.20 px, with a 91 px footer below it. | `pottery-editing-visible-intersection.json`, `pottery-middle-edit-text200.jpg`, `pottery-end-edit-text200.jpg` |
| MANRI: fixed-date choice lacked a date field | A fixed-date draft exposed only the month input. The original requested date had to live in the long notes. | Selecting fixed date exposes a native date field in the existing month field's position. Month and date values both survive switching options. | `photo-adjacent-branches-full.json`, `photo-date-filled-text200.jpg` |
| MANRI: enlarged form controls remained paired and narrow | At 390 px / 200%, the service and month controls were 164.61 px wide. | At 390 px, the controls are 343.22 px wide; at 320 px they are 281.63 px. Desktop remains two columns at normal text and becomes one column at 200%. | `candidate-photo-*-r2-layout.json`, `candidate-photo-phone390-text200-r2.jpg` |
| MANRI: 320 px comparison copy was too small | The “60 分鐘” body cell used 12 px type / 20.4 px line height. | It uses 14 px / 23.8 px. At 200%, the comparison scrolls horizontally inside its existing region; two ArrowRight presses moved it 80 px. The page itself remained 320 px wide. | `comparison-320-body-text.json`, `comparison-visible-layout-results.json`, `candidate-photo-comparison-short320-text200-visible.jpg` |

All evidence filenames in this report are under `evidence/v08/ordinary-refinement-44/` unless another directory is specified.

### Coffee 19

The phone reading order is now title, bean metadata, flavor tags, rating/favorite, complete tasting note, and complete brewing recipe. The existing “配方” shortcut remains in the existing detail tools. Desktop composition is unchanged by the new mobile rule.

The own record contains a multilingual bean title, origin and roaster metadata, custom flavor, favorite and rating, decimal dose/water/temperature, grind details, a 736-character recipe, and a 1215-character tasting note. Every native value was preserved. Keyboard activation of “配方” focused the recipe section; “照這杯再沖” carried the complete bean and recipe fields into the form. The edit form retained the complete notes and recipe.

At 390 px / 200%, favorite moved from y = 7692.90 px to y = 695.39 px. At 320 px / 200%, it moved from y = 8769.40 px to y = 847.78 px. The latter still requires a short scroll because the original bean metadata itself is long; the tasting-note length no longer controls access to favorite.

Only mobile CSS order/spacing and the asset/cache version references changed. The note storage and export implementation were preserved.

### Pottery 14

The existing textarea receives `field-sizing: content`, a 12 em minimum height, and vertical resize. The existing dialog header, body, footer, form order, and save controls remain the interaction structure. Long text occupies the body scroll surface.

The 1153-character original registration note was edited through visible native controls. Keyboard movement placed a multilingual insertion at character position 178, then added an end paragraph. The resulting 1236-character note equals the complete original string with exactly those two additions. The full before/after strings and insertion position are in `pottery-authored-update-full.json`.

At 390 px / 200%, the textarea's total content height was 6598 px; **632.20 px was visible** within the dialog body. Its internal scrollTop was zero and clientHeight equaled scrollHeight. The measurements distinguish total content size from the actual editing space.

At 320 × 568 / 200%, Control+End reached the final paragraph, Tab navigation reached the existing save button, and Enter saved successfully. The screenshot `pottery-short-keyboard-save-text200.jpg` shows the final paragraph and focused save control together. Reopening the editor returned the complete edited note.

The neighboring course-note editor and an empty new-registration form were also operated. Course note content and all other course/student fields stayed intact. The asset/cache references were advanced to refinement 14.

### MANRI refinement 1

The fixed-date branch switches the month label/input to the new date label/input at the same form location. The native draft gains an additive string field, `date`, while retaining `month`. An old v1 draft imports with an empty date; no date is inferred from its prose. Entering `2027-01-16` updates the native draft and the generated inquiry text.

Weekday, weekend, flexible, and fixed timing options were each operated. The original month `2027-01`, structured date, complete long notes, name, contact, purpose, and references remained available. Portrait, family, and brand were selected through the comparison controls, ending back on the original brand choice. Importing the original draft and using “復原匯入” restored the structured date and every other native value.

The form grid uses a minimum track based on both readable text width and 40% of the available width. This caps the normal desktop form at two columns while allowing one column at small widths or enlarged text. The first auto-fit attempt produced three desktop columns; that result was captured and the final rule corrected it.

The 320 px comparison keeps three plans in the existing table, raises small copy to 14 px, and uses the existing keyboard-focusable scroll region when enlarged. Native date input focus has multiple internal segments; its observed Tab sequence is retained in `photo-native-date-keyboard-segments.json`.

## Complete native data continuity

The original authored inputs are in `original-inputs.json`. The complete original exports are:

- `coffee-original-native.json`
- `pottery-original-native.json`
- `photo-original-native.json`

Both baseline and candidate imported those files through their visible UI. Initial export comparisons preserved all native fields. Candidate MANRI added only the empty `date` field at this stage. Every metadata difference remains in the corresponding `*-original-import-diff.json` files.

The native exports after actual candidate operations are:

- `coffee-candidate-after-actions-native.json`
- `pottery-candidate-after-actions-native.json`
- `photo-candidate-after-actions-native.json`

The intentional authored changes are the pottery note additions and the MANRI structured date. Coffee returns to its original favorite state. No source fixture was injected into storage or the application's data objects; authoring, imports, exports, edits, and recovery were driven through visible controls. Storage failure was induced only for the three explicit interruption checks.

### Fresh browser restart

The completed cross-runtime sequence used exports from Chrome 152.0.7977.82 and fresh persistent profiles in bundled Chromium 159.0.8154.6. Each product was imported through its UI, exported, and then its entire persistent browser was closed. A newly launched browser used the same profile, opened the product, located the authored work through the UI, and exported it again.

| Product | Compared native leaf fields | Reopened authored data | Complete roundtrip differences |
|---|---:|---|---|
| Coffee | 155 | Full 1215-character tasting note; complete recipe, bean metadata, IDs, favorite, rating and decimals | `$.exportedAt` only |
| Pottery | 197 | Full 1236-character edited note; course/person IDs, relationships, capacity, dates, other notes, attendance and statuses | `$.updatedAt` only |
| MANRI | 15 | Structured date, original month, full multilingual long notes, all contact and purpose fields, two original reference IDs | `$.updatedAt` and `$.savedAt` only |

The first completed cross-runtime roundtrip records these exact metadata changes:

| Field | Before | After |
|---|---|---|
| Coffee `exportedAt` | `2026-12-06T05:33:52.795Z` | `2026-12-06T05:46:40.781Z` |
| Pottery `updatedAt` | `2026-12-06T05:35:22.097Z` | `2026-12-06T05:46:41.549Z` |
| MANRI `updatedAt` | `2026-12-06T05:37:08.538Z` | `2026-12-06T05:46:43.915Z` |
| MANRI `savedAt` | `2026-12-06T05:37:08.538Z` | `2026-12-06T05:46:43.915Z` |

The full sequences, raw exports and comparisons are in `fresh-bundled-browser-roundtrips.json`, `*-fresh-bundled-import-native.json`, `*-fresh-bundled-reopened-native.json`, and `*-bundled-entire-roundtrip-all-fields-diff.json`. Original-to-final comparisons also retain the intentional content changes. Comparisons recurse through every native field and array entry, compare types and full strings, and record presence differences; long text and blank paragraphs are not normalized.

## Interruption and recovery actually operated

| Product | Induced failure | First visible result | Recovery |
|---|---|---|---|
| Coffee | Write failure on the note storage key while toggling favorite | “這次沒有儲存成功。請再試一次。”; the previous favorite state remained | Restore writes, retry, restore the original favorite, then compare all 155 native fields |
| Pottery | Write failure after keyboard edits to the note's middle and end | The open editor retained the complete 1236-character string and displayed “尚未儲存” | Retry save, reload, reopen editor, then save using keyboard at 320 px / 200% |
| MANRI | Autosave write failure after changing the structured date to 2027-01-17 | The complete draft and date remained in the form with a storage error status | Manual retry, reload and confirm the date, then return to 2027-01-16; import/undo also restored it |

Full failed-save contents are in `coffee-favorite-failure.json`, `pottery-first-failed-save-full.json`, and `photo-first-failed-save-full.json`. Screenshots retain the first visible failures.

## Layout and text-enlargement evidence

The initial matched layout run covers baseline and candidate × three products × desktop 1440 × 1000, phone 390 × 844, and short phone 320 × 568 × normal text and 200% text. Corrected MANRI form captures use the `-r2` suffix. The comparison table has a separate visible-route set at all three dimensions and both text sizes.

The enlargement procedure snapshots original computed font sizes and line heights, including the HTML element, rendered descendants, and native form controls, then applies a factor of two. It records each before/after measurement and actual screenshots. It does not use CSS zoom or shrink text to fit. The recorded enlargement files report no font, numeric line-height, or appearance mismatch. There are 41 raw metric files; six belong to the initial comparison capture on the wrong route and are explicitly excluded as comparison evidence.

The valid comparison set is `comparison-visible-layout-results.json`; the invalid set remains in `comparison-layout-results.json` with its correction record. Targeted UI captures and full element measurements accompany the raw metrics. The original execution has 103 screenshots. The completed standalone replay adds 77, for 180 screenshots at handoff.

## First failures and corrections retained

| First result | Classification and correction | Preserved evidence |
|---|---|---|
| Photo initial auto-fit yielded three desktop columns | Candidate layout regression. Final min-track rule caps the desktop form at two columns. | `first-candidate-regression.json`, original `candidate-photo-desktop.jpg`, final `-r2` captures |
| Comparison selectors had zero rectangles while inquiry route was active | Capture error. Navigate through the Services link and require visible comparison before taking measurements. | `comparison-first-attempt-invalid.json`, both capture sets |
| Coffee recovery assertion expected the word “無法” | Assertion wording error. The actual UI correctly said “沒有儲存成功”. | First failed assertion and screenshot; corrected check |
| Pottery menu visibility was checked immediately after viewport change | Harness timing error. The selected course and person were present; waiting for the visible person menu completed the same operation. | `pottery-first-selector-timeout.jpg`, UI JSON and action failure log |
| Pottery full-field assertion expected bracket array paths | Assertion path error. The comparator emits `$.classes.6.people.0.note`. | Original failed check and corrected all-field comparison |
| One Tab was expected to leave native date input | Assertion model error. Native month/day/year segments retain input focus before timing receives it. | `photo-native-date-keyboard-segments.json`, focused timing screenshot |
| Chrome 152 persistent-profile export closed its page/context after restart | Reproduced with a separate single-button synthetic download page. Normal first launch download succeeded; the reopened profile failed. Bundled Chromium 159 completed both diagnostic downloads and all product roundtrips. | `coffee-roundtrip-first-failure.json`, download retry event files, `download-diagnostic-events.json`, `download-diagnostic-bundled-events.json` |
| Chrome native-download experiment completed the tiny diagnostic but left the reopened coffee export as an incomplete download | Environment experiment retained; complete product continuity was then verified with bundled Chromium. | Native diagnostic events, `coffee-native-roundtrip-first-failure.json`, corresponding raw download files in the owned artifact directory |
| Generated replay helper initially failed syntax checking | JavaScript replacement text interpreted the comparator's dollar sequence. The generator now inserts helpers through a replacement callback. | `replay-initial-syntax-failure.mjs`, worker action/failure logs, final successful standalone execution |

The original execution's check log contains 54 passing checks and the three first assertion failures above. The corrected standalone replay independently executes **50/50 passing checks**. It does not overwrite the original records.

## Run the complete replay

From the repository root:

```sh
node .artifacts/ordinary-refinement-44/replay.mjs
```

The runner starts its own static server on an available port, creates fresh contexts, imports the full original fixtures, captures normal/enlarged layouts, operates the recovery and neighboring flows, runs the bundled-browser persistence sequence, and closes its contexts, browser, and server. It writes a new timestamped evidence directory under `evidence/v08/ordinary-refinement-44/`. Browser profiles stay in the owned artifact directory.

The executed final replay is:

`evidence/v08/ordinary-refinement-44/replay-2026-12-06T05-53-47-704Z/`

Its `replay-result.json` contains all 50 checks and complete field comparisons. `standalone-replay-execution.json` records exit code 0, full stdout and empty stderr. The final replay reported zero page errors. Its own complete native exports and metadata differences are preserved separately from the earlier execution.

The source snapshot of the exact text-enlargement functions used by the runner is `.artifacts/ordinary-refinement-44/text-enlargement.mjs`.

## Remaining work with highest value

**MANRI's repeated selected-plan context before the inquiry form remains the highest-value UI issue from the sealed cold review that this authorized patch did not address.** The original M1 evidence recorded the first field at y = 578 px on desktop. The selection already appears in the service control and the summary. Consolidating that repeated context into those existing locations would recover vertical space. The next independent reviewer should assess the integrated inquiry flow from its first opening.

Workspace 35 belongs to the separate root implementation. This phase changes the three products above; the sealed Workspace 34 verdict remains available in the original review, and the new reviewer can operate Workspace 35 alongside these candidates.

The operated browser scope is Chrome 152 for visual and interaction measurements, and Chromium 159 for the completed persistent-browser restart/download sequence. The retained Chrome 152 download interruption gives the integration owner an exact standalone environment reproduction.

## Earlier sealed review phases

The independent first-stage rubric and UI verdict remain at:

- `docs/reviews/v08/ordinary-brand-cold-42/rubric-sealed.md`
- `docs/reviews/v08/ordinary-brand-cold-42/raw-verdict-sealed.json`
- `docs/reviews/v08/ordinary-brand-cold-42/ui-verdict-sealed.md`

The source-based second stage remains at:

- `docs/reviews/v08/ordinary-brand-cold-42/skill-assessment.md`
- `docs/reviews/v08/ordinary-brand-cold-42/phase-two-verdict-sealed.json`

That assessment contains the nine official-source comparisons, replacement matrix, actual observation scope, and the sealed Conditional / No / Conditional judgments on novice world-class use, sole-installed-skill replacement, and autonomous experience evolution. This implementation phase leaves those judgments intact.

## Cleanup and handoff

The original six contexts, primary Chrome instance and port 19444 server were closed. Each diagnostic/persistent context was closed in its own success or failure path. The standalone runner closed its own runtime after completion. `primary-runtime-cleanup.json` records the primary cleanup.

Use `evidence-index.json` for the evidence inventory. Root can now integrate the frozen sources, run the required repository gates, and launch the new independent review.
