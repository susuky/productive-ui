# First attempts and recoveries — actual-cold-458

This record keeps the first unsuccessful observations alongside their recoveries. The product verdict uses the confirmed application outcomes.

| First attempt | Observed result | Recovery and retained evidence |
|---|---|---|
| Initial task address | A literal `task` prefix was included in the ID; the file API returned `Task not found`. | Used exact known ID `056ca5514515425fb34635736cad9159`. No task list or replacement task was created. |
| Controller working directory | The absolute `cwd` argument was rejected as outside the permitted workspace before execution. | Started the same owned controller with `cwd: "."`. Process `37f7a3da3d5447f997a6f6475ba69c0a` is the only review controller. |
| First two native import-picker entries | The picker closed, but the workspace stayed empty, including after reload. The observed file input had no selected file. | Supplied the same complete archive through the ordinary file input. `04-import-native-picker.png`, `05-import-submitted-native.png`, `07-import-empty-after-reload.png`, `08-import-confirmation-native.png`, `09-import-observed-state.json` and the successful `11-import-complete-observation.json` are retained. Recipient import later used the ordinary observed file-chooser event and succeeded directly. |
| Move destination locator | The unscoped exact-name locator resolved to the background notebook button. The open `移動到` dialog intercepted pointer events and the locator timed out. | Scoped the action to the observed dialog and clicked its visible destination text. `failures.ndjson` retains the complete first failure; `26-moved-to-workshop.png` and `27-reload-whole-values.json` retain the result. |
| Fast typing in the native Save name field | `36-author-export-name-filled.png` showed an incomplete final path while typing/completion was still settling. Save had not been clicked. | Re-entered the full path at a slower native key pace in the same Save dialog. `36b-author-export-full-name.png` shows the complete path. The same observed Save button was then clicked once. |
| First comparator read | The comparator returned `BadZipFile` while the first export was finishing. The failure timestamp precedes the completed archive's modification time by about 8ms. | Observed the same file, which completed at 940,494 bytes, then ran the existing comparator successfully. The completed native export was not repeated. `37-author-native-save-completed.png`, `38-author-export-current-state.json`, `37-comparator-before-write-complete.log`, `failures.ndjson` and `39-input-to-author-native.json` retain the sequence. |
| Immediate capture-dialog screenshot | `50-preserved-pending-capture.png` captured the opening transition, with the fading surface visible. | Reopened the same unmodified pending capture and waited for the visible transition to settle. `55-preserved-pending-capture-settled.png` is the final visual reference. |
| Tool calls returned queued/running jobs | Some file/image/process observations and writes returned durable pending job IDs. | Observed those same jobs with `job_get` and drained the same controller cursor. No pending action was replayed to obtain output. |

All image/JSON paths in the table are under `evidence/v08/actual-cold-458/`. Action code and timing are in `actions.ndjson`. The original comparator failure remains under the review's private runtime directory and its credential-free traceback is copied into the evidence path named above.

## Confirmed application outcome

The completed workflow retained the complete authored text through Undo, Redo, moving, zoomed editing, narrow editing, reload, content search and native transfer. The recipient retained the original 38 note records, all 148 original version payloads, 25 attachment files and the complete pending draft with its original file. Further recipient work changed only the newly authored note and added one version. No confirmed application data-loss or editing failure occurred in this workflow.

## Post-verdict association lookup

The first overlay-list request used `docs/reviews/v08/ordinary-refinement-443/source-overlay` and returned a missing-directory result. The neutral entry located the retained overlay under `.artifacts/ordinary-refinement-443/handoff/source-overlay`; its eleven paths were then listed successfully. This file-API lookup occurred after the product verdict and controller closure and did not alter either. The publication mapping records the successful exact location.
