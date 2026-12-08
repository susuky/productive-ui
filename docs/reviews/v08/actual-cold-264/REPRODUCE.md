# Neutral reproduction entry — review 264

This entry provides frozen materials, native files, runtime commands and observation steps. It contains no scores or expected product verdict. For a new independent review, freeze your own rubric before opening the products and read the verdict/correction reports only after sealing that judgment.

Project: `/home/nvidia/ping/productive-ui`  
Durable task: `2ea8c304349e4112b74cd96f787654bb`  
Review directories:

- `docs/reviews/v08/actual-cold-264`
- `evidence/v08/actual-cold-264`
- `.artifacts/actual-cold-264`

All owned browser and server processes were stopped at the end. The final drain is recorded in `evidence/v08/actual-cold-264/cleanup-final.json`.

## 1. Frozen source, build and native input

Use these preserved materials directly; no rebuild or dependency install is needed.

| Material | Path relative to project root |
| --- | --- |
| Atlas complete supplied source/build archive | `.artifacts/actual-cold-264/frozen/atlas-candidate-source-dist.tar.gz` |
| Kanso complete supplied source/build archive | `.artifacts/actual-cold-264/frozen/kanso-candidate-source-dist.tar.gz` |
| Extracted Atlas backend/source | `.artifacts/actual-cold-264/candidate/atlas-source` |
| Extracted Atlas frontend build | `.artifacts/actual-cold-264/candidate/atlas-dist` |
| Extracted Kanso backend/source | `.artifacts/actual-cold-264/candidate/kanso-source` |
| Extracted Kanso frontend build | `.artifacts/actual-cold-264/candidate/kanso-dist` |
| Original Atlas native input | `evidence/v08/actual-cold-264/inputs/atlas-after-review.atlas` |
| Original Kanso native input | `evidence/v08/actual-cold-264/inputs/kanso-after-review.zip` |
| Atlas private-runtime launcher | `docs/reviews/v08/actual-cold-264/launch-atlas.py` |
| Kanso private-runtime launcher | `docs/reviews/v08/actual-cold-264/launch-kanso.mjs` |

The two launchers and both source/build archives were copied unchanged from the supplied neutral candidate package. Source code, builds, original native input and original attached files were preserved. Dependency links in the extracted copies use the existing installations.

The formal `/home/nvidia/ping/training-atlas` and `/home/nvidia/ping/kanso` directories remain read-only. Run the independent copies with a separate state directory. Shared port 19544 and shared processes are unrelated to this reproduction.

## 2. Start a new blank private runtime

The examples below use ports 25520, 25521 and 25522, which were clear at review shutdown. Keep each launcher in its own terminal/process so it can be closed and its exit observed.

Set the same variables in each terminal:

```bash
cd /home/nvidia/ping/productive-ui
REVIEW_COPY=/home/nvidia/ping/productive-ui/.artifacts/actual-cold-264
REVIEW_STATE=/home/nvidia/ping/productive-ui/.artifacts/actual-cold-264/replay-blank
REVIEW_NODE=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node
```

Atlas:

```bash
NODE_BINARY="$REVIEW_NODE" python3 docs/reviews/v08/actual-cold-264/launch-atlas.py \
  --backend-root "$REVIEW_COPY/candidate/atlas-source" \
  --dist "$REVIEW_COPY/candidate/atlas-dist" \
  --state "$REVIEW_STATE/atlas" \
  --port 25520
```

Kanso:

```bash
DATA_DIR="$REVIEW_STATE/kanso" \
KANSO_DIST_DIR="$REVIEW_COPY/candidate/kanso-dist" \
PORT=25521 PREVIEW_PORT=25522 KANSO_ACCESS_TOKEN='' \
"$REVIEW_NODE" docs/reviews/v08/actual-cold-264/launch-kanso.mjs \
  "$REVIEW_COPY/candidate/kanso-source"
```

Open `http://127.0.0.1:25520` and `http://127.0.0.1:25521` in a new Chrome profile. Atlas’s private launcher creates `access-private.json` in its selected state directory; use its `accessCode` for the local login password and choose a new reviewer account name. Kanso starts without seeded notes.

Do not change the account’s data or preferences before importing an Atlas complete backup into that new account. Wait for the visible restore-completion state before proceeding.

### Native imports

Atlas: Data and settings → Import and backup → Restore from complete backup → Select complete backup → choose the original `.atlas` file → Confirm or resume restore.

Kanso: 設定 → 匯入檔案 → choose the original ZIP. Wait for the import result before creating new notes.

These inputs are complete native workspaces, including original records, long notes, original attachments and unfinished work. Import through the visible controls; no API seeding or browser-storage injection is needed.

## 3. Browser control available in this environment

The review used installed Chrome `/usr/bin/google-chrome` (observed version 152.0.7977.82) and the installed Playwright package resolved from the project:

```js
import { createRequire } from 'node:module';
const { chromium } = createRequire(
  '/home/nvidia/ping/productive-ui/package.json'
)('playwright');
```

For an owned CDP profile:

```bash
/usr/bin/google-chrome \
  --headless=new --no-sandbox --disable-gpu \
  --no-first-run --no-default-browser-check \
  --remote-debugging-port=25526 \
  --user-data-dir=/home/nvidia/ping/productive-ui/.artifacts/actual-cold-264/replay-profile \
  --window-size=1440,900 about:blank
```

Connect using `chromium.connectOverCDP('http://127.0.0.1:25526')` and use its existing browser context. All browser actions in the review were normal navigation, controls, native input, file choosers, clipboard paste, dialogs, touch or keyboard events.

For downloads, set Chrome’s Browser.setDownloadBehavior to an owned directory with events enabled. Trigger the actual UI download, record Browser.downloadWillBegin and Browser.downloadProgress, and wait for the same native download GUID to reach completed before reading the downloaded file. The helper in `cdp-browser-helper.mjs` shows the exact mechanism used; it does not write candidate data.

The execution history used `worker.py`, `node-worker.mjs`, and `runtime-helpers.py`. Their exact browser commands are preserved in the native action log.

## 4. Daily-work reproduction route

Choose your own substantive content when making a new independent evaluation. The review’s completed work is also available in the native outputs below.

### Atlas route used

1. Open the existing Cold205 squat progression and its complete original notes and setup image.
2. Add two meaningful sets to the original recorded set; fill weights, reps and RPE; append a continuation note; finish the workout.
3. Create an upper session from the existing Wednesday — Upper B template. Complete the bench, row, shoulder press and face-pull sets, duration and notes. Finish it, leave it and reopen it.
4. Open the existing Lower A unfinished workout. Read the original notes and planned sets. Make a planned-weight edit, observe the available Save/Log controls and resulting state, and retain another unfinished field and note.
5. Open session/block/set original attachments through More actions → Workout images and videos, preview them and download the originals.
6. Open Plans → December Base — three calm mornings → Week 1 → Add session to inspect the existing unsaved plan-editor draft. Leave it unfinished.
7. Use Data and settings → Create backup to obtain a new native archive. This action starts a browser download.

The review’s two completed records are named **Cold205 — low-bar squat progression** and **Upper B — 12/08 steady return**. Its unfinished session and existing unsaved plan form are named **Lower A — leave this plan unfinished**.

### Kanso route used

1. Open original long project notes and their PNG, CSV and TXT attachments.
2. Create two full notes from those materials, using actual multiline keyboard entry/paste. Leave and reopen both.
3. Find notes by title/content and original attachment name.
4. Append a dated paragraph to the original long June work plan while preserving its complete body.
5. Open Quick capture and continue the original unfinished text while preserving the original attached file and destination notebook. Close the capture without turning it into a finished note.
6. In Settings → Offline downloads, download the complete workspace.
7. Use Settings → Export workspace for the full native ZIP, including unfinished capture and originals.

The review’s new notes are **河岸修繕｜12 月 9 日場勘決議** and **修繕工作坊｜物件故事試行清單**.

## 5. Complete cold stop, offline continuation and fresh restoration

For the cold step, retain the current Chrome profile and private server state. Record the current URLs, exact unfinished text and field values. Close the entire owned Chrome process and both owned servers, then observe their exits and the absence of listeners.

Restart the same Chrome profile while the product servers remain stopped. Use page-level offline network emulation as needed, and record actual network/browser state. Open the cached products, inspect unfinished work, edit meaningful content and save where the UI requires it. Open/download original files through the product controls. Preserve both the initial observations and any correction.

Then close Chrome, restart the same private servers and reopen the same profile. Allow synchronization to finish and create complete native exports through each product.

For a fresh transfer, use a separate empty runtime state and separate Chrome profile. Suggested review ports were Atlas 25528 and Kanso 25524, each with its corresponding private state. Import the newly exported complete native files through UI, inspect the two completed records, unfinished work and original attachments, then make and submit a further edit.

Wait for the visible submit/save operation to finish. Reload, inspect the result, export again, and compare the actual native record content and original bytes. The comparison scripts here read native files and compare business fields/payloads directly.

## 6. Sizes, text, touch and keyboard

Use a 1440-wide viewport for first glance, then 390 × 844 and 320 × 740 for real controls and reading. Preserve the viewport screenshot and accessible snapshot.

For genuine 200%, open Chrome’s `chrome://settings/appearance`, set Page zoom to 200%, and observe viewport width/devicePixelRatio and readable text. Perform real editing/search at that setting, then return zoom to 100% before the separate narrow-viewport observations.

Use native touch events or actual touch-capable browser controls for primary actions. For keyboard, traverse inputs and modal controls, use command search and Escape, and distinguish browser-chrome focus boundaries from focus entering background app controls.

## 7. Preserved native outputs

All paths below are relative to `evidence/v08/actual-cold-264/`.

| Native file | Stage |
| --- | --- |
| `downloads/atlas-review264.atlas` | Main-profile complete native export after work and offline continuation |
| `downloads/kanso-review264.zip` | Main-profile complete native export after work and offline continuation |
| `downloads/atlas-fresh-next-edit.atlas` | Intermediate fresh-profile export, retained as part of the observation chronology |
| `downloads/atlas-fresh-submitted-next-edit.atlas` | Final submitted fresh-profile native output |
| `downloads/kanso-fresh-next-edit.zip` | Final fresh-profile native output |
| `downloads/*original*` | Native original attachment downloads and opened original files |

For the exact retained environments, work on copies of the following directories and preserve their original ports when using a copied profile:

| Retained state/profile | Original origin/account |
| --- | --- |
| `private/main/atlas`, `private/main/kanso`; `.artifacts/actual-cold-264/profile-main` | Atlas 25520, Reviewer264; Kanso 25521 |
| `private/fresh/atlas`, `private/fresh/kanso`; `.artifacts/actual-cold-264/profile-fresh` | Atlas 25523, Reviewer264Fresh; Kanso 25524 |
| `private/fresh2/atlas`; `.artifacts/actual-cold-264/profile-fresh-atlas-clean` | Atlas 25528, Reviewer264Restore |

Each Atlas state’s access file belongs to that private launcher. The browser profile preserves the corresponding local work and session.

## 8. Evidence map

- `native-actions.jsonl`: exact ordered native browser operations.
- `native-results.log`: browser operation outputs, including initial errors.
- `process-events.jsonl`: runtime starts, stops, cold proof, corrections and cleanup.
- `chrome-cdp-events.jsonl`: native download completion and Chrome exit metadata.
- `cold-before.json`, `cold-recovery.json`: exact unfinished content before/after full closure.
- `native-export-comparison.json`: original inputs versus main native outputs.
- `atlas-fresh-comparison.json`: preserved intermediate Atlas observation.
- `atlas-fresh-submitted-comparison.json`: final submitted Atlas native comparison.
- `kanso-fresh-comparison.json`: restored Kanso work and subsequent native export.
- `atlas-*.jpg/.txt`, `kanso-*.jpg/.txt`: viewport images and corresponding accessible snapshots.
- `chrome-native-200-percent.jpg/.txt`: actual Chrome zoom setting.
- `atlas-390-controls.json`, `kanso-390-controls.json`: target rectangles and hit-test visibility.
- `native-online-trace.zip`: initial online native work, including initial imports and size/zoom work.
- `native-offline-cdp-trace.zip`: resumed offline native work and original downloads.
- `native-online-export-trace.zip`: online continuation and native exports.
- `native-fresh-kanso-trace.zip`: observed fresh-profile continuation after reconnect, original opening and export.
- `native-fresh-atlas-trace.zip`: new empty-account Atlas restoration and continued work.
- `native-fresh-atlas-submitted-trace.zip`: final note submission, reload and native export.
- `cleanup-before-worker-exit.json`, `cleanup-final.json`: resource shutdown evidence.

The first interrupted browser and first fresh-worker trace did not finish exporting a trace ZIP; their action logs, screenshots, native files and process observations remain. The completed traces have their actual stage names above.

For interpretation after an independent verdict, read `FINDINGS-AND-CORRECTIONS.md` and `PRODUCT-VERDICT.md`.
