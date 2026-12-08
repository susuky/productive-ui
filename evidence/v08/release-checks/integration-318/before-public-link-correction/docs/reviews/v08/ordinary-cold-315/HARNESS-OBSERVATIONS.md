# Harness observations and recovered interruptions

The product verdicts are frozen separately. This file retains the operational interruptions observed while using the frozen candidates.

## Native interaction method

The review ran an installed Google Chrome with separate owned persistent profiles, controlled through installed Playwright and CDP. Application imports used visible UI actions and native file choosers. Native downloads used Browser download events, completed file paths and reads of those actual files. Keyboard work used editor locators and key operations; touch used CDP touch input at the measured editor bounds. Browser zoom was changed through Chrome Settings, Page zoom, to 200%.

The scripts are [controller.cjs](../../../../.artifacts/ordinary-cold-315/controller.cjs) and [reflow.cjs](../../../../.artifacts/ordinary-cold-315/reflow.cjs). The Stillwork document input record is [stillwork-new-document-input-method.json](../../../../evidence/v08/ordinary-cold-315/stillwork-new-document-input-method.json). Its [operation transcript](../../../../.artifacts/ordinary-cold-315/stillwork-new-document-input-observed.cjs) was written after the observed operation and was not replayed.

## Retained controller errors

The complete error messages and timestamps remain in [runtime-events.jsonl](../../../../evidence/v08/ordinary-cold-315/runtime-events.jsonl).

| Command | Observed interruption | Recovery |
|---|---|---|
| menus | MANRI summary text “移轉” matched both inquiry-draft and studio-transfer controls | Used the visible studio control's exact accessible label |
| menus-continue | A background page screenshot timed out after fonts loaded | Brought the owned page to the front before later captures |
| populated-screens | The first open details element had a hidden summary | Used visible summaries; the later active-editor matrix is the completed imported-content matrix |
| borrowed-read | The restored T10 draft offered “續填預約,” while the first selector expected “新增預約” | Read the visible action, continued the draft and saved the full original-reading transcript |
| business-six-fill | MANRI getByLabel(“拍攝方案”) selected a hidden section | Used the visible combobox's accessible role/name |
| business-stage4 | After a queued return, the next action was “交給 陳柏青,” while the selector expected “登記借出” | Continued through the visible person-specific handoff action |
| new-business-finish-borrowed-book | Saving a reservation correction opened its record dialog; a background customer-row click was blocked by that dialog | Continued inside the already-open record dialog |

The initial first-impression triplets were completed and sealed. An interrupted later populated-screen batch was not represented as completed; the active editor/menu captures and their measurements document the successful imported-state observations.

## Tool and transport observations

- Absolute cwd/path arguments were rejected by the connector's workspace path policy. Relative workspace paths succeeded.
- A read_process max_bytes argument above the tool limit was rejected; later reads stayed within the limit.
- A long write_stdin request was rejected before execution. The commands were split and their results observed.
- An unsupported exec_command max_output_chars property was rejected before execution and removed.
- One function-runtime transport reset required reconnecting the chat-side tool store. The durable remote controller and owned browser continued.
- Queued jobs were observed through their existing job IDs. The final task process observation and controller drain are retained.
- Some image batches exceeded the chat output budget. The relevant individual screenshots were reopened from their saved files for judgment.

No application implementation was repaired during these recoveries.

## Final closure

The controller finished with exit code 0, has_more=false and final cursor 333441. Every owned Chrome start has a matching exit; both generations of owned servers exited. The final process scan found no remaining Chrome with an owned profile path, and ports 26300–26319 were closed. [Lifecycle evidence](../../../../evidence/v08/ordinary-cold-315/resource-lifecycle-and-final-check.json)

## Final evidence packaging observations

The first evidence-index generator assumed every native-export manifest was a list. `native-main-exports.json` is keyed by product, and that first generator exited with a TypeError (process `cf0c587c63ce48a8a9ca56ce3d42a072`, exit 1). The generator was corrected to normalize that mapping to entries and completed successfully. The resulting report and index had 468 local links checked with no missing targets; all six score sums and threshold decisions matched the frozen rubric.

An earlier completed auxiliary inspection process still had unread output after the controller had closed. Its remaining output was drained to cursor 349671 with has_more=false and exit code 0. This did not start a browser, server or application test. [Auxiliary output drain](../../../../evidence/v08/ordinary-cold-315/auxiliary-output-drained.json)

After the task was marked completed, the connector rejected a late inventory-refresh command before execution. The task was briefly returned to active solely to save the completion observation and final file inventory, then completed again. No application or resource was reopened.
