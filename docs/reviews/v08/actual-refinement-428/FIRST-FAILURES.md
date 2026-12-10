# First failures — actual refinement 428

Full inputs and raw results remain in evidence/v08/actual-refinement-428/controller-transcript.jsonl, browser-results.jsonl, and first-failures-full-inputs.json. Original failed screenshots and build output are retained. This index records what failed first and how work continued.

## Rendered product failures

| First failure | Evidence | Correction and final observation |
| --- | --- | --- |
| The first candidate's 320 px query input narrowed to 83.578125 px after adding the single explicit clear action. The actual “90 seconds” query clipped. | 12-after-320-query.png, 12-after-320-query.json, first-failure-03.json | Hide the filter's visible word below 360 px while retaining the accessible button name, filter icon, count, and 44 px target. The final query is 140 px wide; 18-after-320-query.png preserves the complete query and first result at y321.78125. |
| At 320 px, the inherited native reps input could be 35.8125 px wide. | 36-original-unfinished-lower-320.png, first-failure-04.json | Preserve intrinsic flex wrapping and impose min-inline-size max(44px, existing intrinsic calculation). Final reps/RPE fields are 44.40625 × 44 px, weight 49.40625 × 44 px; all 30 visible metric fields meet 44 × 44. See 39-final-320-native-fields.png and final-320-native-fields.json. |

## Browser action failures

These seven failures are preserved with their complete submitted browser code and original error result in first-failures-full-inputs.json.

| Command ID | Initial failure | Continued from actual state |
| --- | --- | --- |
| candidate-matched-captures | Journal navigation timed out after reload because the Review navigation section was collapsed. The active-workout capture preceding it had completed. | Opened Review and continued the same candidate and dataset. |
| journal-range-week-day-month | A label locator for Jump to date matched both the input and button. | Used the observed textbox role and continued the date action. |
| journal-compare-saved-period-and-month | A blind filter toggle closed the already open panel, so a hidden select timed out. | Read the actual expanded state, reopened the panel, and selected the value. |
| open-existing-unfinished-note | A button-name lookup for Notes did not match the actual accessible name, Workout notes. | Used the existing Workout notes action and resumed the full original draft. |
| original-plan-health-and-native-export | An exact Resume draft name did not match the actual accessible name including its workout title. | Read the two existing draft entries and their full labels. Both remained available. |
| preserve-plan-health-and-request-export | A text locator first matched a hidden select option containing Gym Dynamometer. | Read the visible grip-history rows and continued with the complete readings. |
| receiver-preserved-original-unfinished-work | At 320 px, the visible Notes text is hidden, so a text click timed out. | Used the 44 px parent button with its Workout notes accessible name, then retained the complete 1,433-character original note. |

## Tool input and recovery failures

1. The first source-mutation stdin payload was 5,867 bytes, exceeding the tool's chars limit. It was rejected before execution; the process cursor remained unchanged. The entire original input is in first-failure-01.json. The exact script was retained as .artifacts/actual-refinement-428/apply-overlay-01.py and then executed once from the same controller.
2. After context recovery, read request actual-refinement-428-read-72 was accidentally reused with different bounded-read arguments. The tool returned “request_id already belongs to a different call.” No mutation was submitted. task_get recovered the already-successful original output and next_cursor 249725; subsequent reads continued from that cursor. This recovery is also preserved in first-failures-full-inputs.json.

The three builds exited 0. The existing Vite warnings are preserved in their complete build logs. Every export/import and continuation retained the complete actual input. No failing fixture was reduced or replaced.
