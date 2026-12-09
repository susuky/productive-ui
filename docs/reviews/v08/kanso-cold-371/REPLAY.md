# Review 371 replay and evidence

## Runtime and provenance

WebCodex ll1 task: `efb070955808449fbecae6cc1f4c36a0`.
Repository: `/home/nvidia/ping/productive-ui`.
Durable stdin controller: `e3db1c810dee45d6bee00a047b040ae9`, remote PID 2625000.
Initial browser process: `c1d74309670e45c0b09a61d2d711ff55`.
Initial runtime process: `cfe30527032346c0998dd3f364472e4a`.
Owned ports: 27120–27139. Owned display: Xvfb :371.

The source archive, selected candidate and complete input paths are in `REVIEWER-START.md`. Use a fresh extracted folder for replay so that archived results stay intact. The source and build byte binding is `evidence/v08/kanso-cold-371/source-binding.json`.

## Executable action record

`steps/*.mjs` contains every controller action exactly as submitted. `evidence/v08/kanso-cold-371/actions.jsonl` records the corresponding time, result or original exception. `REPLAY-INDEX.md` lists the exact chronological order.

The first browser runner accepted a JSON object `{name,code}` at localhost port 27138, POST /step. The replacement `controller.mjs` accepts that JSON object followed by a newline on stdin. It evaluates the action with the observed page/context, persistent review state, filesystem, process launcher and screenshot helpers. It also accepts `{"name":"close-final","cmd":"close"}` for normal shutdown. The source for both runners is included.

Start the replacement runner from the project root with `node docs/reviews/v08/kanso-cold-371/controller.mjs`. Its helper calls are `startRuntime(name,port)`, `startBrowser(phase,profile,offline)`, `stopBrowser()`, `stopRuntime()`, and `shot(name)`. They create owned runtime data and browser profiles, capture traces, record PIDs and close their own children.

The stored steps are the complete observed action record, including partial actions before failures. A new execution generates new note, attachment and version IDs. At those selection points, use the IDs returned by the corresponding creation/history controls in that execution. The fixed input IDs remain stable. Do not replay an uncertain mutation twice. Observe its result before continuing.

## Actual sequence

| Steps | Work |
|---|---|
| 001–007 | Empty first view, sealed criteria and first impressions, empty export, complete native import and settled populated first view |
| 008–020 | Original notes, full earlier versions, search/list exploration, all original attachment downloads and complete text/byte comparisons |
| 021–023 | Continue unfinished capture, reload it, search with keyboard and open a matching original note |
| 024–029 | First substantial repair-workshop plan, real CSV, native Undo/Redo/reload, snapshots, compare and restore |
| 030–034 | 390/320px phone layouts, actual touch, navigation/history, native phone edits and reload |
| 035–039 | Root-only and fixed-root 200% text; corrected post-render history enlargement; actual native Chrome 200% operation and keyboard edits |
| 040–047 | Full-workspace offline download; whole owned process stop; about:blank offline relaunch; cold app load, traffic proof, native offline edit/Undo/Redo/reload/export, resumed sync |
| 048b–050 | First fresh browser/data account, empty export, restore first work product and read original reading-group source notes |
| 051–052c | Second useful hosting plan, real CSV, reload, product download and native export |
| 053–055 | Second fresh browser/data account, empty export, final native restore, both new tasks, capture and attachment readbacks |
| 056–058 | Complete native values, direct bytes, explicit attachment path mapping and unchanged source/build binding |
| 059–061 | Evidence inventory, independent final score seal and normal final browser/server close |
| 062 onward | Report, replay index, complete archive and controller close/drain |

The two empty accounts use fresh profiles/data directories named `restore-one` and `restore-two`, with runtime ports 27122 and 27124. The first account uses 27120. The browser debugging port is 27139.

## Cold offline evidence

`whole-cold-stop-proof.json` records the first whole browser/server stop and all closed owned ports. `cold-before-first-navigation.json` and `cold-offline-owned.json` record about:blank plus offline networking before app navigation. `cold-first-navigation.json` records the cached document. `cold-traffic-probe.json` contains the failed uncached request with ERR_INTERNET_DISCONNECTED. `cold-offline-complete-work.json` contains real edit/Undo/Redo/reload equality and complete native export. `online-resume.json` records the unchanged text after normal networking resumed.

The JavaScript online flag became true after navigation while the actual uncached request remained blocked. Both observations are retained. All operations stayed in the same cold browser.

## Size and visual evidence

- `text-enlargement-measurements.json`: both text-enlargement methods at 1440/390/320.
- `fixed-text-history-corrected.json`: fixed-root text enlargement applied after the history body rendered.
- `native-zoom-correct-window.json`, `native200-operated.json`: actual Chrome zoom metrics, editing and keyboard results.
- `screenshots/041-native200-actual-desktop.png`: full native desktop including the 200% browser badge.
- `screenshots/010-earliest-history-comparison.png`: desktop multi-pane toolbar.
- `screenshots/033-phone320-normal.png`: normal narrow toolbar.
- `screenshots/036-fixed200-320-history-corrected.png`: enlarged narrow history body.

Each screenshot has accompanying UI text. Full Playwright trace files cover the subsequent main browser, cold offline browser and both restore browsers. The initial trace-stop error is separately retained.

## First failures and corrections

| Record | Observation and correction |
|---|---|
| Initial process cap | A short exec was not executed. Work continued through the existing durable controller. |
| 004 | Export had closed Settings; reopen Settings before the import control. |
| Initial PTY close | Ctrl+C also reached Chrome, interrupting trace stop. The replacement stdin controller closes browser tracing and child processes individually. |
| 010 | Review code assumed note content was a string. Native content was an object. The original failure and already captured history screenshot remain. |
| 014 / 015 / 016 | An empty history placeholder was selected on a note without versions. The UI stated that editing creates versions. Filter the empty option. |
| 025 / 026 / 027 | The file menu opens an insertion dialog before the native file chooser. Observe the dialog, choose the file and press Insert. |
| 031 / 032 | Mobile navigation is a dialog, not the desktop complementary region. Actual touch actions had already worked. |
| 033 / 034 | The mobile save indicator was hidden. Text, native Undo/Redo and reload were verified through the observed controls. |
| 035 / 036 | A history rerender replaced temporary text-enlargement styles. Apply the fixed-size enlargement after selecting and rendering the version. |
| 036 / 037 / 038 | Native keyboard zoom initially targeted an Open Files window. Dismiss it and focus the observed Kanso Chrome window. DPR 2 confirms actual zoom. |
| 048 / 048b | Duplicate script parameter declaration failed before any mutation. Rename the local binding and run the corrected step. |
| 052 / 052a–c | Oversized stdin input was rejected before execution. The same planned work was divided into smaller accepted actions. |
| 053 / 054 | Two Chrome pipe-reader children drained just after the first observation. The follow-up process observation showed both gone. |
| 056 / 057 | Literal archive-path comparison exposed new attachment storage names. Compare exact bytes by preserved attachment ID and record every old/new path. Derived Markdown matched after only those path substitutions. |

These failures remain in the original result files. No candidate code was changed in response.

## Complete data and shutdown

`native-roundtrip-values-and-bytes.json` preserves complete raw field differences for every stage. `native-media-and-path-mapping.json` records direct media comparisons, document/version/draft binaries and derived Markdown path substitutions. The scripts used to create both records are included.

The full final output is `evidence/v08/kanso-cold-371/downloads/final-native-output.zip`. Standalone final Markdown work products and both source CSVs are in `.artifacts/kanso-cold-371/new-work/`.

`final-browser-server-stop-proof.json` records server exit 0, an empty remaining-PID observation, and all owned ports closed. The final stdin close result and process exit are drained through the durable WebCodex process above before the task is marked completed.
