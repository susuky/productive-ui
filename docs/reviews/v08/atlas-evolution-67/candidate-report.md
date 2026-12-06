# Atlas67 — implementation candidate

The candidate focuses daily navigation, makes long notes directly writable, makes the native meal date reflow with enlarged text, and shows a workout save action when there are actual edits to persist.

Frozen frontend: /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-67/dist-frozen

Baseline: deployed Atlas51 final11, frozen release-integration-49/atlas/dist-review61, and the sealed daily-cold-61 review (86/100).

## Measured outcomes

Layout comparisons use the same complete native61 fixture. Viewports are 1440×960, 320×780, 390×480, plus 320×480. Text enlargement fixes the HTML root at 16px and doubles every captured HTML descendant font size and numeric line height. Each settled measurement records its complete element list, matching counts, native appearance, geometry, and screenshot.

| Task / measurement | Deployed baseline | Candidate |
|---|---:|---:|
| Desktop daily navigation height | 581px, 12 equal destinations | 255px, 4 daily destinations and a native disclosure |
| Desktop first meal position / width | y381.98 / 1105px | y381.98 / 1105px |
| Meal date width, 390×480, normal text | 177px | 177px; date and slot remain on one row |
| Meal date width, 390×480, genuine 2× | 177px, clipped date | 364px, complete native date |
| Meal date width, 320×480, genuine 2× | 294px | 294px, complete native date |
| Meal date width, 320×780, genuine 2× | 262px | 262px, complete native date |
| Session note, desktop normal: textarea height | 153.95px | 620px |
| Session note, 390×480, 2×: top / visible height | y304.80 / 162.20px | y86 / 298.80px |
| Session note, 390×480, 2×: width | 332px | 364px |
| Session note, 390×480, 2×: Save row top | y1313.19 | y396.80 |
| Meal note entry, 390×480, 2×: textarea top | y1245.97 after Modify meal | y138.80 after Note |
| Meal writing area, 390×480, 2× | Below initial viewport | 364×232px, fully visible |
| Completed workout with no edits | Persistent Save workout bar | No redundant commit bar; 77px reclaimed |

The meal textarea was already content-sized in the baseline. The change is its entry path and working context: Note opens the same textarea in a viewport that reserves space for Save. The full meal form retains its content-sized textarea. Session notes use the same approach, with Settings in the existing Save row. Switching modes retains the actual textarea node and native Undo history.

The date/slot row uses text-sized intrinsic wrapping (11em, capped by available width). The ordinary compact row stays intact; doubled descendant text makes the fields wrap even when the root font remains 16px.

### Representative images

![Native date at 390×480 and genuine 2×](../../../../evidence/v08/atlas-evolution-67/final-meal-390x480-text2x.png)

![Native date at 320×480 and genuine 2×](../../../../evidence/v08/atlas-evolution-67/final-meal-320x480-text2x.png)

![Session middle-paragraph editing with Save visible](../../../../evidence/v08/atlas-evolution-67/final-session-middle-changed.png)

![Meal middle-paragraph editing with Save visible](../../../../evidence/v08/atlas-evolution-67/final-meal-middle-changed.png)

## Two navigation compositions

Both compositions were rendered against the same populated original data. A focused vertical rail reduced navigation height from 581px to 257.39px in the prototype and retained the first meal at y381.98 with 1105px width. A horizontal top composition expanded the meal to 1305px but moved its first row to y457.98. The vertical rail preserves 76px more vertical working space for the current task and is the chosen composition. Its implemented navigation is 255px tall.

The four primary routes are Today, Training, Health, and Nutrition. The remaining routes are under Plan & review. A selected secondary route remains visible beside the primary group and is omitted from the expanded list to avoid a duplicate destination. Mobile navigation retains its existing four destinations and More entry.

Comparison sources: composition-0-baseline.*, composition-a-focused-rail.*, composition-b-horizontal-workspace.*. Prototype code is retained beside this report.

## Commit behavior and partial workouts

A Record set action already persists that set through the existing write path. The former Save progress control remained visible afterwards. The candidate shows Saved locally and makes completion the next relevant action. An edited set restores Save changes; saving it and reopening verifies the new value without a second commit. Saving the session note also immediately persists it through SessionForm's existing Save.

The implementation distinguishes saved prescriptions from unsaved input by passing the existing preservePlanned option into SetLogger.hasPending. Its default behavior remains available to existing callers. Training tracks changes in entry count, pending state, and asynchronous readiness so a restored workout shows the right action after leaving and returning to the route.

The actual partial-workout trial created a session, exercise, and two sets through the UI. Set 1 was recorded at 30×5. Set 2 was saved as a 32.5×5 prescription. A full browser restart retained active status and one completed/one planned set. Explicit Finish changed only the session status, recordedAt, revision, and updatedAt; both set records stayed intact.

Evidence: flow-recorded-set-one-commit.*, release-partial-saved-after-browser-restart.*, release-partial-route-return-ready.*, release-flow-active-after-restart.atlas, release-flow-finished.atlas, partial-finish-native-differences.json.

## Complete originals and native transfers

The complete author originals and native61 source are copied under evidence/v08/atlas-evolution-67/originals. The author fixture contains the original 675-character session note and complete 388/397/379-character meal notes. The native61 source also preserves its reviewer-made edits and additions; it is used identically for both presentation comparisons.

The baseline and candidate were imported through the application's native restore UI into empty runtimes. Each has 16 records and 24 relationship edges. Every record field is equal apart from the natural userId reassignment. Record IDs, creation and update timestamps, revisions, complete note text, set results, nutrient calculations, and all relationships match.

The edit trial made four deliberate changes: the first squat weight 40→41, one sentence in the session note, the lunch phrase 175g→180g, and a new breakfast paragraph written offline after a full browser restart. The original paragraphs and all other user-entered fields were retained. The existing meal Save path also renews the manual food snapshot version fields; the exact before/after values are retained in native-edit-complete-differences.json. Natural record revisions and updatedAt values follow these writes.

The browser was fully closed and restarted offline twice. The first restart reopened saved lunch, session, and weight data. The second restarted after saving the offline breakfast addition and reopened that entire note exactly.

The resulting native export was imported through the UI into a new empty runtime. The entire browser was closed and reopened. All three full meal notes, the full session note, and all six set weights were read again. A fresh native export still contains 16 records and 24 relationships. Its only record differences are userId. Native backup ownership, backup identifiers, creation time, parent/mode, snapshot revision, and packaging metadata change with the new owner and backup.

Primary data evidence:

- final-presentation-native-comparison.json — exact original presentation comparison.
- final-native-before.atlas — initial candidate records.
- final-native-after-edits.atlas — complete edited/offline state.
- expected-final-complete.json — complete initial and final record values.
- offline-before-close.json — actual activated service worker before the browser shutdown.
- final-offline-browser-restart.* and final-offline-write-browser-restart.* — full process restart evidence.
- native-transfer-exact-comparison.json — every transferred record field and relationship.
- transfer-native-after-browser-reopen.atlas — native output after fresh transfer and browser restart.
- transfer-session-browser-reopen.* and transfer-breakfast/lunch/dinner-browser-reopen.* — actual reopened working surfaces.

## Validation and retained attempts

The final source passes 90 affected tests, TypeScript checking, and the production build. Tests cover native date validation and DST, original session fields and hidden imported names, interrupted plan recovery, individual and batch persistence, failed-save retry, planned-set preservation, offline nutrition drafts, navigation routes/locales, save-scope visibility, and asynchronous entry readiness.

Logs: affected-tests-release-ready.log, typecheck-release-ready.log, build-release-ready.log. Exact exit codes and source paths are in validation.json.

The first full-height writing trial exposed a real caret obstruction: the sticky Save row covered the middle paragraph while native selection moved through the text. Those images remain under candidate-* and prototype-*; the chosen bounded writing viewport keeps the native caret and Save independently visible.

The actual partial-workout trial exposed two additional issues. The default hasPending included already saved planned sets; a route return could also miss a readiness-only transition. Both failures remain in commands.jsonl/results.jsonl and were turned into affected tests before the final 90-test pass.

All earlier build/test failures and tool outcomes remain. This includes missing copied build inputs, the initially misplaced layout-effect dependency, old test expectations, the first premature empty-home screenshot, startup timing, and incorrect selectors. preserved-failures.json indexes failed worker commands.

The final-* layout matrices use the final navigation, date, and writing CSS. Subsequent changes were the planned-input/readiness semantics in Training and SetLogger; release-* images and the 90-test logs cover that frozen source. The native persistence paths were unchanged.

## Exact source handoff

source-manifest.json lists 14 precise paths: 9 frontend files and 5 affected test files. Each entry points to the original preimage, candidate afterimage, actual-source location, and copied candidate source. candidate.patch is the unified diff. The source itself remains under .artifacts/atlas-evolution-67/candidate.

Before/after images of source files:

- evidence/v08/atlas-evolution-67/source-before/
- evidence/v08/atlas-evolution-67/source-after/

Actual application source, backend/config/database code, canonical pages, and shared skills were not modified. No git operations or deployment were performed.

## Replay and fresh review

review-entry.md contains the exact empty-runtime launch commands, native fixture, and account entry details.

replay-ui.py reproduces an empty runtime, native UI import, full-field comparison, matched viewport matrices, and native Undo checks. It then exports the records again and asserts that viewing and Undo left them unchanged. The script is assembled from the executed helpers and syntax checked. The complete executed sequence and raw outcomes are commands.jsonl/results.jsonl; worker.py can execute individual recorded commands.

Example, from /home/nvidia/ping/productive-ui:

    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-67/replay-ui.py --variant before --run-name replay-before-01 --port 22567
    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-67/replay-ui.py --variant after --run-name replay-after-01 --port 22568

Each replay uses its own new workspace and browser profile and closes its owned runtime and browser. matched-measurements.json contains the existing paired numeric evidence. This report gives implementation decisions and measured results; independent scoring remains in the separate review.
