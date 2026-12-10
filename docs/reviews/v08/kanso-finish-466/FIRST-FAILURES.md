# First failures and corrections

The first artifacts remain in the task evidence. This record distinguishes product observations from authoring and test-script mistakes.

| First observation | Resolution | Retained evidence |
| --- | --- | --- |
| An early local orchestration string had a quoting error before any remote tool executed. | Corrected the orchestration string. | `evidence/v08/kanso-finish-466/FILE-PREPARATION.md` |
| Initial process arguments used a zero timeout and then an absolute working directory rejected by the harness. Neither created a controller. | Used the documented positive timeout and project-relative working directory; one owned controller then ran. | Task tool history |
| The first layout replacement found two Move anchors and stopped after partial App edits. | Saved the partial file, restored only App from frozen461, and used the exact document-menu anchor. | `private/first-failures/01-App-partial.tsx`, `private/failures.ndjson`, `01b-finish-layout.mjs` |
| The first header-action measurement included descendants of closed menus because it used geometry alone. | Restricted measurement to header bounds and hit-tested each control center. | Original `03-matched-pairs.json`; corrected `07-visible-header-actions.json` |
| The first 320px Insert Escape assertion expected the editor body to own focus. | The native behavior returns focus to the visible Insert trigger while retaining the editor caret. The same check passed for Block Operations. | `06-narrow-first-failure-correction.json`, `07-narrow-menu-focus.json` |
| Native window lookup ran before the new document title reached the X window. | Observed the owned windows, then allowed the title to settle before the same zoom workflow. | `08-native-zoom-and-export-request.mjs`, `private/08a-native-window-inspection.json`, `08b-native-zoom-and-export-request.mjs` |
| The recipient Save picker remained open after a coordinate click and Return. | Observed the same pending picker, raised its own window, and activated Save with Alt+S. No second export request was created. | `private/09-recipient-export-picker.png`, `private/10a-recipient-save-current.png`, `private/10c-recipient-save-current.png`, `private/10e-raised-picker.png` |
| The first transfer assertion treated the comparator's empty `missing: []` array as truthy. | Read the full comparator report and checked `missing.length`. The original 38 records, 148 version payloads, 26 media payloads, and capture draft were already unchanged. | `10f-transfer-proof-and-final-frames.mjs`, `10-original-to-recipient.json`, corrected `10g-array-count-and-final-frames.mjs` |

## Floating-toolbar observation

The original immediate screenshots are retained. The repeated checklist → Escape → blank-click sequence on source461 showed the native floating toolbar's closing snapshot at opacity 0.872696 with a 250ms transition; it was absent at 500ms. The candidate showed opacity 0 immediately and no toolbar at 500ms. The implemented change sets the native popover's supported close durations to zero. The observed issue is a visible closing snapshot over the text.

The independent464 screenshots were taken immediately after each gesture. They supply the gesture to reproduce; they do not establish a toolbar remaining after the transition completed.
