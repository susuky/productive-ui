# Training Atlas 408 — focused refinement report

Frozen: **2026-12-09T18:16:57.210Z**. Task: `af92222ee92e4716be2168510a29ce80`.

## Result

Both observed404 gaps were resolved in the matched runtime sequences:

- The complete 2,208-character Plan draft accepted the original 162-character continuation. Native Undo returned to the complete original text in two steps; native Redo restored the complete continuation in two steps. Save, return, reload, and a cold offline return retained all 2,370 characters.
- The original-image viewer kept download and close inside320 and390 CSS-pixel viewports with normal text, both direct200% text-enlargement methods, and actual Chrome200% zoom. Fit,100%, keyboard pan, zoom controls, original download, close, and Escape focus return worked.

The candidate was built once. Its three source changes remained unchanged throughout runtime validation and were then frozen.

This is an informed implementation using the sealed401 findings and Skill399 reading. The401 product verdict of90.62 and Phase2 verdict of82.15 remain sealed. A new independent product review uses `REVIEWER-START.md`.

## Scope

408 changed exactly three files relative to frozen404:

| File | Change |
| --- | --- |
| `apps/web/src/pages/Plans.tsx` | Seed the Plan note's native textarea through a stable attachment callback. Preserve the existing draft write, unchanged-state comparison, formData save, and conflict flow. |
| `apps/web/src/components/ImageViewer.tsx` | Put Fit and100% in a native disclosure opened by the current percentage. Keep zoom out/in as direct actions. Return focus to the disclosure after choosing a scale. |
| `apps/web/src/components/ImageViewer.css` | Give the dialog an explicit shrinkable column; constrain toolbar and viewport minimum width; reserve44-pixel download/close columns on phones. |

The complete source is the396 source base, then the404 overlay, then the408 overlay. Public assets and dependencies are reused. Source, patch, and frontend paths are listed in `SOURCE-FROZEN.md`.

The narrowed validation scope is recorded in `VALIDATION-SCOPE.md`. The rest of404's journeys and its two genuine empty-recipient continuations remain the existing evidence.408 reran the changed editing and image workflows, complete native comparisons, and the cold return.

## Matched native Plan editing

Both accounts began with the same complete native input:365 records,6 media assets,3 Plan drafts, and9 session-note drafts. Separate persistent contexts isolated their localhost cookies.

The selected original draft belongs to plan `eeddc40d-d6ca-43f4-bf05-dfcfa9caf623`. It contained2,208 characters. The test repeated the original404 continuation and actual `keyboard.type` input at a3ms delay, followed by up to ten native Control+Z commands and the matching number of native Control+Shift+Z commands.

| Observation | Frozen404 reference |408 candidate |
| --- | --- | --- |
| Complete original note |2,208 characters |2,208 characters |
| After continuous typing |2,370 characters |2,370 characters |
| Undo sequence lengths |2,369 →2,368 → … →2,360 |2,211 →2,208 |
| Undo returned to original |No, after10 steps |Yes, after2 steps |
| Redo sequence |Ten steps restored the ten undone characters |2,211 →2,370 |
| Same textarea element |Yes |Yes |
| Focus after Redo |Textarea, caret at2,370 |Textarea, caret at2,370 |
| React-owned default value |Present through Field |No value/defaultValue prop |

The two Undo groups are reported as observed.408 uses the browser's history and does not install an Undo handler or a custom history stack.

The source diagnosis was grounded in the working WorkoutForm pattern. Its native textarea is initialized by a stable ref and is left to the browser during feedback rerenders. PlanForm previously passed its note through Field's defaultValue while draft status changed. Adopting the existing native ownership pattern resolved the matched sequence.

Evidence:

- `raw/baseline-plan-native-undo-redo.json`
- `raw/main-plan-native-undo-redo.json`
- `screens/05-baseline-plan-original-end.png`
- `screens/06-baseline-plan-native-redo.png`
- `screens/05-main-plan-original-end.png`
- `screens/06-main-plan-native-redo.png`

All evidence paths in this report are relative to `evidence/v08/actual-refinement-408/`.

### Explicit save and return

The candidate used the actual **Save new version** action and waited for the form to close. The program page returned, then reloaded. The complete native export confirmed the saved2,370-character note.

The original unfinished draft also contained a revised name and first-exercise prescription. Saving correctly published those pending values:

- Name: **Wednesday — bench setup and evening handoff**
- Bench Press: **43.75kg ×7reps**,3sets
- Remaining three exercise targets: every field preserved from the existing version
- Rest values and original technique notes preserved
- New version:2
- The planned schedule entry points to version2 while retaining its original version reference

The existing plan record changed only `name`, `note`, and `schedule`. The new version retained the complete four-target structure. Version1 and the other364 original record data objects remained unchanged.

Evidence: `raw/plan-save-reload.json`, `raw/native-intended-changes.json`, and `raw/full-native-comparisons.json`.

## Original-image viewer

The same complete original attachment, `cedar-six-session-plan-reference.png`, was used on both sides. Its natural dimensions are1440×900 and its original payload is71,845bytes.

Actual matched screenshots were captured at1440×900,390×844, and320×568. The ordinary desktop screenshot checks the changed toolbar within the existing desktop layout.

### Reproduced404 failure

With320×568 and200% direct text enlargement, both root-included and root-excluded methods reproduced the original dimensions:

| Element | Frozen404 geometry |
| --- | --- |
| Dialog |320pixels wide |
| Toolbar |524.15625pixels wide |
| Download |x325.21875–369.21875 |
| Close |x474.15625–518.15625 |

The actions were outside the320-pixel viewport. The full initial observations and screenshots remain in `raw/baseline-viewer-matched.json` and `screens/12-baseline-viewer-text200-*-320.png`.

###408 operation matrix

Every row below exercised Fit,100%, keyboard panning, zoom in/out, original download, Escape focus return, reopening, and the visible close action.

| Method | CSS viewport | Result |
| --- | --- | --- |
| Normal text |390×844 |Passed |
| Normal text |320×568 |Passed |
| Direct text200%, root included |320×568 |Passed |
| Direct text200%, root excluded |320×568 |Passed |
| Direct text200%, root included |390×844 |Passed |
| Direct text200%, root excluded |390×844 |Passed |
| Native Chrome200% |320×506 |Passed |
| Native Chrome200% |390×506 |Passed |
| Cold offline return |320×568 |Passed |

At320pixels, the toolbar remained320pixels wide. Download occupied x224–268 and close occupied x270–314. At390pixels, those ranges were x294–338 and x340–384.

At100%, the image rendered at1440×900 CSS pixels. Its original1.6 aspect ratio was retained. Actual arrow-key panning changed both horizontal and vertical scroll positions. Fit returned the complete image to the available viewport. The percentage disclosure retained usable Fit and100% options without adding a secondary toolbar row.

All nine original downloads matched the complete original bytes. One unique downloaded original is retained as `native/downloaded-original.png`; each operation's byte comparison is recorded.

Both close and native Escape returned focus to **Preview attachment cedar-six-session-plan-reference.png**. The Fit/100% disclosure returned focus to its summary after a choice.

Evidence:

- `raw/candidate-viewer-outcomes.json`
- Per-case `raw/14-*`, `raw/15-*`, `raw/16-*`, and `raw/19-*` files
- `screens/15-candidate-text200-root-320-fit.png`
- `screens/15-candidate-text200-root-320-actual-pan.png`
- `screens/20-cold-original-image-readable-heading.png`

### Measurement methods

Phone widths used headed desktop Chromium viewport emulation. Direct text enlargement used the same fixedSkill399 helper and root-included/root-excluded settings as404. Its completion observations were supplemented with actual control rectangles and operation.

Native zoom used a headed persistent browser with `viewport:null`, actual X11 Control+0 followed by five Control+Plus commands, and real window resizing:

| State | Inner size | Outer size | DPR |
| --- | --- | --- | --- |
| Before zoom |640×1013 |640×1100 |1 |
| Native200% |320×506 |640×1100 |2 |
| Wider native200% window |390×506 |780×1100 |2 |

The browser frame captures preserve the native200% indicator. Separate viewer screenshots and rectangle records preserve the application state. These native window heights differ from the568/844-pixel emulated phone heights and are recorded separately.

Evidence: `raw/native-chrome200.json` and `screens/16-native-chrome200-frame-*.png`.

## Cold offline return

The complete candidate browser was closed. Its server stopped normally with exit0, and the origin was unreachable. The same profile was reopened with network disabled before the first navigation. The page reported `navigator.onLine=false`.

The saved program and complete2,370-character Plan note returned. Opening and closing its editor without changing it created no new draft. The original image opened, rendered at100%, panned through real keyboard input, downloaded with exact original bytes, and returned focus correctly.

The retained reading screenshot pans to the original image's plan heading and session rows, demonstrating a readable portion of the complete original at100%.

Evidence: `raw/cold-offline-start.json`, `raw/cold-saved-plan.json`, `raw/cold-complete-outcome.json`, and the final complete native output.

## Complete native results

Original input is reused at:

`evidence/v08/atlas-cold-401/native/original-complete-input.atlas`

Every408 output below is retained in full under `evidence/v08/actual-refinement-408/native/`.

| Output | Bytes | Records | Media | Plan drafts | Session-note drafts |
| --- | ---: | ---: | ---: | ---: | ---: |
| `candidate-before-complete.atlas` |660,958 |365 |6 |3 |9 |
| `baseline-first-failure-complete.atlas` |661,122 |365 |6 |3 |9 |
| `candidate-after-save-complete.atlas` |661,322 |366 |6 |2 |9 |
| `cold-final-complete.atlas` |661,322 |366 |6 |2 |9 |

All four comparisons passed their explicit expected state:

- All365 original IDs retained.
- No unexpected existing-record data changes.
- Candidate saved/cold outputs contain exactly one new plan-version record with the expected draft-reserved ID and complete expected version data.
- The saved Plan draft is removed after publication. The other two Plan drafts preserve their full fields, entries, units, and semantic metadata.
- All nine session-note drafts preserve their complete notes and base-note content.
- All six media asset records and their existing references remain intact.
- All five distinct original payloads remain byte-for-byte exact:76,269;35,551;37,775;71,845;34,982bytes.

Comparisons account for the local import's owner/generation mapping. They compare complete record data, complete draft content and structures, and original binary payloads directly. The native files remain available for independent inspection.

The first-exercise changes were already present in the original pending draft:42.5kg/6reps became43.75kg/7reps when that draft was explicitly saved. The other three targets match their prior complete data.

Authoritative comparison: `raw/full-native-comparisons.json`. The readable comparison procedure is `docs/reviews/v08/actual-refinement-408/compare-native.js`.

## First failures retained

The original404 source, frozen frontend, and failure evidence remain unchanged.408 also retains its own matched reference failures and all setup/locator failures:

- Frozen404 native Undo still consumed one character per step.
- Frozen404 direct-text200% viewer still expanded to524.15625pixels.
- An initial absolute cwd was rejected by the file/command API; the controller started with the project's relative cwd.
- A read-output limit and an oversized stdin request were rejected before execution. The bounded read limit and a file-backed script invocation were then used.
- The first login click action timed out while waiting for stability; native Enter submitted the same populated local login form.
- The first cold Plan locator searched for Edit. Inspection showed the existing accessible name Edit plan; that action opened the saved editor.

The complete command/results stream, initial screenshots, and native reference output remain retained. `raw/first-failures-index.json` and `raw/tool-input-failures.json` identify them.

## Build, freeze, and closeout

- One production build completed successfully.
- TypeScript:1,049 files,0diagnostics.
-408 source patch: read-only apply check, exit0.
- Product source and frontend frozen at18:16:57.210UTC.
- All owned browser/server/X processes closed normally.
- Four closed runtime/profile directories removed; the frozen `atlas-dist` is retained.
- Controller `4f6d4b02a92641c083168c7880766ea4`: completed, exit0, final cursor63716, `has_more=false`.
- Root filesystem observed at75.85% after cleanup.

See `CLEANUP.md` and `raw/controller-final-drain.json` for exact closeout evidence.
