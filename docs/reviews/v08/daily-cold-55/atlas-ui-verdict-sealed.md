# Training Atlas: sealed independent daily-use review

Sealed at 2026-12-06T09:17:15Z. **88/100. Daily adoption: Yes. World-class: Conditional.**

I would use this candidate daily to record workouts and meals. The tested content survives real editing, offline browser restarts, and a native transfer into a genuinely empty workspace. Its clearest remaining weakness is short-screen density: on a 390 x 480 viewport, the nutrition page shows no actual meal row before scrolling. Enlarged text makes the repeated training chrome more costly.

## Independence and candidate

The complete UI verdict was sealed before reading application source, Productive UI instructions, earlier reviews, implementation reports, or competitors. The immutable candidate was `.artifacts/release-integration-49/atlas/dist-review55`. Only the infrastructure launcher was consulted. All data lives in owned isolated runtimes on ports 22155 and 22157; source and import used separate browser profiles and separate blank data directories.

## Scores

| Dimension | /10 | Reason |
|---|---:|---|
| First-use orientation | 8 | Empty state gives a clear first workout; broad navigation and large introduction consume attention. |
| Hierarchy and productive space | 8 | Strong grouping and completed-set collapse; nutrition summary delays actual meals on a short screen. |
| Creation and editing | 9 | Three exercises, nine sets, complete notes and meals were entered and edited successfully; session-note access takes discovery. |
| Navigation and search | 9 | Date moves, deep Japanese note search and completed history worked; meal detail adds a step before editing. |
| Content fidelity and recovery | 10 | All titles, 635-character session note, meal notes and numeric values survived actual clipboard edits and restarts. |
| Native portability | 10 | All 19 record IDs and complete data objects survived empty-workspace import and re-export; only documented ownership/envelope fields changed. |
| Offline continuity | 10 | Whole-browser offline restart retained all records; an offline meal edit survived a second whole-browser restart and synchronized. |
| Responsive layout | 7 | No horizontal overflow at 320px or short 390px; zero actual meal rows appear above the fold at 390x480 and large text increases scrolling. |
| Keyboard clipboard and text accessibility | 8 | Actual clipboard editing preserved full notes at 200% text; 320px enlarged text leaves little immediate working area. |
| Visual craft and return appeal | 9 | Coherent dark olive palette, clear training rows and restrained completion cues; tall summary chrome weakens daily density. |

## Actual daily-use workload

Original prose and values were authored before product use. I created a December 2 session with its full multilingual title, 62-minute duration, and a final 635-character note containing the original training plan, three exercise observations, the full day note, and an explicit actual-workout adjustment. Nothing was shortened to pass a check.

| Exercise | Set 1 | Set 2 | Set 3 |
|---|---|---|---|
| Barbell squat | 60 kg x 5, RPE 6 | 65 kg x 5, RPE 7 | 67.5 kg x 5, RPE 8 |
| Barbell bench press | 40 kg x 8, RPE 6 | 42.5 kg x 8, RPE 7 | 45 kg x 6, RPE 8 |
| Seated cable row | 35 kg x 10, RPE 6 | 37.5 kg x 10, RPE 7 | 40 kg x 8, RPE 8 |

All nine sets were recorded and the workout completed. I used real exercise search, date navigation, Japanese text search inside the long note, empty results, and the completed history. Completed-set collapse is particularly good: it keeps progress visible without permanently displaying every past input.

Three meals retained their original full Chinese/English titles, multilingual notes, breakfast/lunch/dinner types, Asia/Taipei consumption times, consumed status, and all nutrition values. The entered daily totals were 1705 kcal, 95 g protein, 223 g carbohydrate, and 49 g fat. A previous-day check showed an empty day; returning restored all three meals.

## Responsive and editing evidence

I inspected populated desktop 1440 x 1000, 320 x 780, and short 390 x 480 views. Screenshots 29-39 and 58-59 preserve the actual states. The 200% exercise doubled each current HTML element computed font size, without changing layout rules or using page zoom. The measured minimum and maximum ratios were both 2.0 for the desktop and 320px training views (890 elements), and for the short note editor (1051 elements). No horizontal document overflow appeared.

The complete session note and a complete meal note were copied through the system clipboard, edited at 200% text, saved, reopened, and compared in full. Long titles remained complete in editable fields. Visual title folding has a working expansion action. The meal editor has a sticky save action and scrollable content. The day note was stored in the product's session field labelled 當日筆記.

### Observed friction

1. **Short-screen nutrition density:** screenshot `atlas-36-nutrition-short390.png` shows the header, tabs, date and macro summary consuming the first viewport; no actual meal row is visible. A daily diary should expose at least the first real entry sooner.
2. **Enlarged-text training density:** screenshot `atlas-59-narrow-training-text200.png` shows title, date, recovery summary, notes action and exercise heading above the first numeric input. Inputs remain reachable by scrolling, but the working area is small.
3. **Meal editing discovery:** clicking a meal opens a detail panel; a second Modify meal action opens the form. This is clear after discovery and adds a step to frequent corrections.

The palette, type hierarchy and set grouping are coherent. The visually quiet completed state and visible synchronization state make return use feel dependable. The remaining Conditional world-class judgment comes from repeated daily interaction cost, especially small-height layouts.

## Whole-browser offline continuity

I closed the browser and Playwright driver, then launched the same persistent profile with offline mode enabled before navigation. All three meals reopened with complete titles, notes and time fields. I appended a new original lunch note while offline, saved, closed the whole browser and driver again, and reopened offline: the exact complete revised note survived. Training navigation then recovered all nine sets, 27 numeric fields, the full session title and full note. Returning online reached the visible synchronized state. This was two complete browser restarts, not a page reload.

## Native full-field transfer

The source UI exported its native `.atlas` backup. A separate empty runtime and new browser profile showed an empty account before import. The UI preview listed 19 records; actual restore completed. After a complete destination browser restart, I reopened the full session and all three meal forms, comparing full values including the offline lunch addition. A new native export was downloaded from that restored workspace.

Both complete native bundles were parsed and recursively compared, including every record field, container header, and record-stream header. All 19 record IDs and all complete data objects match. This includes session/block/exercise/set foreign IDs, set order and values, every note, meal metadata, every record timestamp, revision and deletion state. The only record change is the expected transfer of all 19 userId values to the destination account.

| Native difference | Explicit interpretation |
|---|---|
| 19 record userId fields; record-stream ownerId | Destination local account owns imported records. All other record fields match. |
| Container id and createdAt | New export job identity and export time. |
| Container ownerId | Destination local account. |
| Container snapshotRevision | Source workspace revision 26; destination workspace revision 19. Each individual record revision remains identical. |
| Container entries[0].sha256, its chunk sha256, checksum | Existing native format metadata changes with ownership and new container metadata. Complete underlying parsed fields were compared directly. |

No other differences were omitted. The source bundle contains three exercises, one session, three blocks, nine sets, and three nutrition records. It contains zero attachments. The complete bundle files, decoded contents, and all differences remain in evidence.

## Evidence and preserved attempts

All paths below are in `evidence/v08/daily-cold-55/` unless stated otherwise.

- `authored-original-input.json`, `atlas-original-training-meal-plan.json`, `atlas-final-authored-session-note.json`: original full text and expected values.
- `atlas-ui-verdict-sealed.json`: fixed scores, rationale, phase boundary and seal time.
- `atlas-native-transfer-verdict.json`, `atlas-native-full-transfer-comparison.json`, `atlas-native-record-all-field-differences.json`, `atlas-native-container-all-field-differences.json`, `atlas-native-recordstream-header-differences.json`: complete transfer findings.
- `atlas-native-source-records-complete.json`, `atlas-native-reexport-records-complete.json`, both `.atlas` downloads: full native content.
- `atlas-session-text200-complete.json`, `atlas-meal-text200-full-copy-save.json`, `atlas-desktop-narrow-text200-audits.json`: full clipboard and measured 200% text checks.
- `atlas-all-meals-offline-restart-complete.json`, `atlas-offline-edit-second-browser-restart.json`, `atlas-training-offline-restart-full-fields.json`: offline restart content comparisons.
- `atlas-import-browser-reopen-all-meals.json`: full restored UI meal values.
- Screenshots `atlas-01` through `atlas-60` with JSON state captures preserve login, empty state, all populated layouts, edits, restarts and native transfer.
- `commands.jsonl`, `results.jsonl`, `worker-raw-output.log`: every worker command, failure and result.

Two browser-harness discovery failures are preserved: a cable row uses the machine-displayed-weight label instead of the barbell-weight label; a meal detail panel requires Modify meal before form editing. Neither caused user content loss. Earlier failed tool payloads and all corrected attempts remain in the task tool trace. No original input was replaced with a marker or shortened. The review uses desktop Chromium and isolated runtime data; the measured results above state the actual workflow and viewport coverage.
