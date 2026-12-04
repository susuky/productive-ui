# Preserved failed probes and recovery

No product source was changed. Earlier failed observations remain in their original evidence files.

| Phase | Failure or non-result | Cause / observed effect | Recovery and classification |
| --- | --- | --- | --- |
| Tool setup | TASK.md read and plugins_list returned “Task not found” using task1214cc40ec59459d9398ea927fad13c1 | The supplied ID included a literal task prefix. | Task-list output was filtered to IDs and projects only; recovered 1214cc40ec59459d9398ea927fad13c1. No task summary, author diagnosis or earlier review was read. Setup failure only. |
| Tool setup | First runtime exec with absolute cwd returned “Path is outside the permitted workspace or targets private metadata” | Connector accepts the project-relative working directory. | Reissued the runtime lookup with cwd='.' and thereafter omitted cwd. No product operation ran in the failed call. |
| Output inspection | functions.exec rejected one read-process wrapper with “SyntaxError: Unexpected token ')'” | An extra parenthesis in the output-formatting wrapper. | The wrapper was corrected and the same original process was read. No browser command was repeated. |
| Blind B interaction | Clicking “↔ Elliot also on Lamps & little electronics” had no effect | The warning is rendered text, not an action. | Preserved in B-overlap-open.json/png. The general editor subsequently completed the intended correction. This remains a real discovery/control cost. |
| Blind A and B note probe | notes-save-immediate-reload assertion failed after stored-record equality passed | The probe clicked Notes after reload. Both apps had remembered it open; this click closed it before the visible-text assertion. | 04-operations-log.json plus both *notes-save-immediate-reload-FAILED.json/png remain. 05-followup-log.json confirms expanded=true immediately after reload, correct rendered multiline text, exact reopened value, and Undo/reload. Probe assumption error; no data-loss penalty. |
| Post-freeze invalid time | Saving 12:30–12:00 is rejected | Expected validation state. End time receives focus and an explicit correction appears. Availability badges still say Available for the invalid interval. | Preserved in both invalid-time-save-attempt.json/png. Gate passes; the misleading availability wording is a scored refinement. |
| Post-freeze storage failure | Save note raises an injected QuotaExceededError from the storage boundary | Expected failure stimulus; saved state remains unchanged. | Both editors retain the typed draft and show “Could not save on this device…” beside Save note. Reload confirms the prior saved entry. Preserved in 06-rubric-state-log.json and screenshots. |
| Post-provenance count clarification | Initial two-versus-three count described time to durable save, not return to the list | A retains a success sheet with Done and Undo; B closes on Save. | 07-postsave-log.json/png records A Save → Done and in-sheet Undo. Both complete loops take three actions. First verdict and scores remain unchanged; final claims concern comprehension/control, not measured speed. |

## Exact failed note evidence

- evidence/A-notes-save-immediate-reload-FAILED.json
- evidence/A-notes-save-immediate-reload-FAILED.png
- evidence/B-notes-save-immediate-reload-FAILED.json
- evidence/B-notes-save-immediate-reload-FAILED.png
- evidence/04-operations-log.json
- evidence/05-followup-log.json

The original 04 probe deliberately remains reproducible with its faulty disclosure assumption. Run 05 separately to reproduce the correction; do not replace 04's output with the follow-up.
