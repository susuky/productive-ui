# Initial findings and corrections — review 264

This log separates product observations from reviewer, selector, timing and browser-harness corrections. The [sealed product verdict](PRODUCT-VERDICT.md) uses the frozen rubric. The underlying chronology remains in `evidence/v08/actual-cold-264/native-actions.jsonl`, `native-results.log`, process events, screenshots and native downloads.

## Scored product observations

### A1. A changed planned set becomes recorded through Save changes

The original Lower A workout contained six planned sets and zero recorded sets. I changed the first squat set from 60 to 62.5 kg and used the page’s Save changes control. The row became recorded and the count became one, while the retained note still said “Planned, not performed.”

This is a product action/feedback problem. It costs three daily-work points. The original source record is intact in `inputs/atlas-after-review.atlas`; the initial changed status is captured in `native-export-comparison.json` and `downloads/atlas-review264.atlas`.

Recovery was performed through UI in the restored copy: Edit set 1 → Result → Mark as unrecorded. This choice saves the status directly; there is no subsequent page Save changes control for that operation. A first attempted extra Save was a reviewer selector error and changed nothing. Reload showed zero recorded sets. The final submitted export preserves the recovered planned state, 62.5 kg, original note and other original fields. Evidence: `atlas-52-pending-status-native-correction.jpg/.txt`, `atlas-fresh-submitted-comparison.json`.

### A2. An unfinished local set input is missing from full native transfer

The second squat set was changed to 61 kg without logging it. The same profile recovered this value after all owned Chrome and both servers were stopped. An original note and the newly typed unfinished note also recovered exactly.

The main native export contained the committed set value of 60 kg, not the retained 61 kg field. A new profile/account imported that backup and displayed 60. The note mentioning 61 still existed. The original unsaved plan-editor form restored correctly, including exact original notes.

This costs three continuity points. It is specifically an unfinished-field transport gap, not a statement that an already submitted set was lost. The preserved main profile still contains the locally retained input. Evidence: `atlas-36-after-browser-close-offline.txt`, `atlas-48-fresh-pending-restored.txt`, `cold-before.json`, `cold-recovery.json`, `downloads/atlas-review264.atlas`, `atlas-50-fresh-original-plan-draft.txt`, `atlas-51-fresh-original-plan-notes.txt`.

## Unscored initial failures and operator corrections

### 1. Durable process setup

The first webcodex exec attempt was rejected by the running-process cap before creating a process. The same durable result was observed before launching after capacity was freed.

A first non-PTY Python input worker later exited 0. Its closed session was observed before replacing it. The lasting worker was PTY process `fb74b361e9d744b384ca525608b6f7bb`, native PID 304526, with input echo disabled. Long helper scripts were written to this review’s own files and loaded through the worker. JSONL input stayed below the PTY canonical-line limit.

These are task harness events; they do not affect either product score.

### 2. Kanso multiline automation fill

The first rich-text `fill()` attempt left only the first paragraph visible. I preserved `kanso-11-first-record` and corrected the entry through genuine keyboard paragraph creation. The complete body is visible in `kanso-12-first-record-typed`.

The second new record used the real clipboard and Control+V. All paragraphs were present and later survived cold operation and native transfer. This establishes successful user paste; it does not establish a product paste defect from the earlier automation fill. No daily-work deduction was made for that initial method.

### 3. Scrolled screenshots and hidden controls

An initial narrow Atlas screenshot was taken while scrolled, clipping the top title region. The top-of-page correction is `atlas-23-mobile390-top`; the final 320 view is `atlas-25-mobile320`. The scrolled title clipping was not called a viewport-blocking defect.

The rectangle inventory included hidden menu elements with nonzero layout boxes. Only hit-test-visible controls were used for target deductions. Hidden nodes with `centerHit:false` are not evidence of inaccessible visible controls.

### 4. Native HTML dialog focus measurement

The initial Kanso focus script tested only `closest('[role=dialog]')`. Kanso used a native HTML dialog, so its descendant controls were wrongly assigned `inside:false`. The observed names—capture content, attachment removal, notebook choice, Save, attachment control and Close—belong to that dialog. The full-body entry represents the browser focus boundary; no background app control was observed receiving focus.

Atlas’s later measurement included `dialog,[role=dialog]`. The focus-flag defect is recorded here so `kanso-keyboard-focus.json` cannot be mistaken for a verified focus escape. Keyboard command search and Escape were actually operated at 200% zoom. No focus-trap failure deduction was made.

### 5. Offline emulation observation

After the first cold restart, the main backend ports were all refused and the products loaded their cached work. The initial Playwright context offline setting did not immediately produce `navigator.onLine=false` in the observed pages. Per-page CDP Network emulation then did. The servers remained stopped throughout the offline work.

The actual offline assertion therefore rests on the stopped servers/port-refusal proof plus the corrected page network state, not on an assumed offline flag. Process events preserve both observations.

### 6. Offline Download.saveAs coincided with owned Chrome closure

During native Kanso original-text download, a download event fired, then Playwright `Download.saveAs` failed with “Target page, context or browser has been closed.” The context had zero pages, and the owned Chrome process was gone. There was no explicit close in that unfinished script. The earlier launch did not retain browser stderr/exit metadata, so no crash cause is claimed.

The Python helper printed Node errors rather than raising them. A dependent Python runtime restart consequently ran after the failed Node script. Those briefly started owned server PIDs were stopped, and their stop was recorded before continuing. No unknown data mutation was repeated.

After confirming no destination file existed, the same profile was reopened while the servers remained off. Both products’ offline edits were still present. Chrome was spawned directly with an owned profile/CDP port and stderr/exit recording; native UI clicks were observed through Browser.downloadWillBegin / Browser.downloadProgress instead of saveAs. Kanso’s 2,767-byte original text and Atlas’s 35,551-byte original PNG completed and matched the prior original downloads byte for byte. Chrome then closed with exit 0.

Evidence: `chrome-cdp-events.jsonl`, `chrome-offline-recovery.log`, `offline-attachment-byte-comparison.json`, `kanso-34-offline-original-downloaded`, `atlas-37-offline-original-preview`, and `native-offline-cdp-trace.zip`. This event is not scored as candidate data loss.

### 7. Automatic Atlas export overlapped Kanso export

Create backup automatically started an Atlas download. I began the Kanso export observer before that asynchronous Atlas download had finished, so the helper initially copied the Atlas file under `kanso-review264.zip`.

Both original browser downloads completed in `downloads/cdp-3/`, with different suggested filenames and native event records. After observing the completed files, the mislabeled copy was renamed to `atlas-review264.atlas` and the actual Kanso ZIP was copied to `kanso-review264.zip`. The original downloaded bytes remain untouched in cdp-3; the naming correction is recorded in process events. No export was repeated to hide the mistake.

### 8. First Atlas fresh import was left before completion

In the first fresh account, I selected the 108-record review backup, clicked Confirm restore, then immediately switched to Preferences and later saved English. The training list remained empty. Returning to restore and selecting the same file showed an incomplete operation, and its subsequent attempt required an empty account.

Read-only observation of that private backend found one preference, zero sessions and zero sets. This instance remains in `private/fresh/atlas`, with screenshots `atlas-40-fresh-restore-confirm`, `atlas-41-fresh-workouts-initial`, `atlas-42-fresh-restore-resume-initial`, and `atlas-43-fresh-restore-settled`. The recorded observations are in `atlas-first-fresh-backend-observation.json` and `atlas-fresh-restore-network.jsonl`.

I then used a separate genuinely empty backend and profile, kept the import view open until its completion state, and obtained “Restored 108 records and 3 attachments.” The imported settings supplied English automatically. This corrected route is in `private/fresh2/atlas`, `profile-fresh-atlas-clean`, and `atlas-44` through `atlas-57`.

The premature reviewer navigation and preference write receive no independent product deduction. The initial result remains visible, and the successful fresh-native route supplies the restoration evidence. No source patch, forced database import, or injected browser state was used.

### 9. Fresh-import file-chooser selector killed a Node worker

After English was selected, I guessed “Choose complete backup” instead of the actual “Select complete backup.” The parallel file-chooser wait rejected while the action waited for the wrong label, and Node PID 310701 exited 1. The Chrome process remained alive.

The durable Python worker observed that exact exit, started a new Node worker, and reconnected to the same owned Chrome CDP session. The visible form was then inspected and the correctly labeled native control used. No duplicate browser, import or unknown data operation was launched. The replacement Node worker, PID 555917, later exited 0.

### 10. A fresh Atlas note initially survived as an unsubmitted draft

I appended the fresh-environment follow-up note, clicked Save, and reloaded immediately. The text returned, but the reopened dialog explicitly said “Draft retained · not submitted.” A later native export, `atlas-fresh-next-edit.atlas`, did not include that sentence. The initial reload proved draft retention, not a completed submission.

Final verification caught the difference. The same profile was reopened, the retained text was still present, Save was clicked, and the dialog was allowed to close. Reload then showed the sentence with no retained-draft status. The new native archive `atlas-fresh-submitted-next-edit.atlas` contains the sentence in the session’s actual note record.

Evidence: initial `atlas-49` and `atlas-fresh-comparison.json`; correction `atlas-55`, `atlas-56`, `atlas-57`, `atlas-fresh-submitted-comparison.json`, and `native-fresh-atlas-submitted-trace.zip`. Only the submitted archive is the final next-edit evidence.

### 11. Routine selector corrections

Other selector failures—search-list label changing from overview to results, an overly broad title regular expression, a native expandable region rather than an ARIA menu, and navigation restoring an open workout rather than its list—were corrected from the observed DOM. The operation log retains them. They were not counted as failed user actions or data corruption.

## Source preservation and shutdown

The supplied full source/build archives were copied unchanged to `.artifacts/actual-cold-264/frozen/`. Both native input fixtures are in `evidence/v08/actual-cold-264/inputs/`. Candidate source, extracted dist, inputs, completed records, original downloads, intermediate/final native exports, and the main/fresh profiles are preserved.

No candidate source was modified, no Git mutation was made, and no new hash/checksum/fingerprint mechanism was introduced. Native exports were parsed as their existing format, and original payloads/business fields were compared directly.

The owned main, fresh and fresh2 runtime launchers were stopped and had no remaining live children/listeners in the assigned range. Every owned Chrome closed; Node exited 0. The evidence Python worker is drained after report creation, with final status in `cleanup-final.json`.
