# Failure chronology and observed followups

The original ordinary-cold-129 inputs, failures, scores and reports remain unchanged. This chronology covers the successor work.

| First observation | Retained raw artifact | Observed resolution |
|---|---|---|
| write_stdin used an unsupported text property | initial-tool-rejection.json | Schema discovery identified chars. The rejected call sent no stdin. |
| The initial broad rg file listing exceeded the process output buffer | initial-inspect2-raw.log; initial-harness-failures.json | Reads were narrowed to the exact predecessor and replay directories. |
| A guessed bookshop after/style.css path did not exist | driver-results.jsonl, focused-source | The actual stylesheet references were read from index.html and inspected at refinement-3. |
| Two initial 2× candidate screenshots scrolled a reservation row taller than the viewport; the date landed above the frame | candidate-bookshop-320x568-2x.jpg; candidate-bookshop-390x480-2x.jpg; candidate-framing-observation.json | Subsequent paired frames scroll the pickup-day element itself with instant alignment. The computed-font records and initial frames remain. |
| The first phone fix allocated the date correctly but left a date-width gutter beside the long book/notes text | bookshop-B-390x480-2x-date.jpg; source-iterations/bookshop-v1 | After the parent's visual inspection, the existing lower content and action rows were made full width. Only the affected bookshop matrix was rerun. The parent accepted the final 390×480 2× frame. |
| A photography #work locator matched the hidden site-header link while the inquiry was open | driver-results.jsonl, A-SW-PH-baselines; photography-A-current-full.json | The visible inquiry-back control was inspected and used. The native import and downloaded file were retained; they were not repeated. |
| The final bookshop matrix attempted to save over the first iteration's aggregate filename | driver-results.jsonl, BK-v2-full-width-detail | All eight final per-condition metrics and both final paired images had already been saved. A uniquely named final aggregate was created directly from those exact files. The first aggregate was preserved. |
| After native document relinking, the test expected a conversation control while the application had opened the document | driver-results.jsonl, SW-branches-BK-C-import; stillwork-C-after-relink-observation.json | The current document and return control were inspected. Returning to the conversation showed Open document with note ID 2. The link mutation was not repeated. |

WebCodex calls that returned queued were followed through their original job IDs. The Node driver remained process 382af53134d445f7a10e8e0a45b6cc15. Browser closure/relaunch was the planned cold protocol, recorded in cold-browser-closed.json and cold-browser-relaunch.json.

Complete exceptions and stacks remain in driver-results.jsonl. The initial raw rejection and buffer exception are separate files because they occurred before the on-disk result logger was enabled.

The first source snapshots and final source snapshots are retained. Native expected changes remain in full field diffs and raw unified diffs, including exportedAt, deliberate edited text, updatedAt/savedAt, and selectedNote after actual navigation.
