# Kanso: offline note and paragraph destinations

## Result

The qualified native replay completes on both sources. The shipped baseline fails the two direct cold offline entries; the candidate opens the full note for both. Original workspace content, attachments, capture draft, editing history, export and empty-workspace restore remain intact.

| Normal browser journey | Baseline DqXwWIqo | Candidate C02_X9Yd |
|---|---|---|
| Whole Chrome closed, network offline before navigation, existing paragraph destination | Full note unavailable after 12.064 s | Full note and existing paragraph available in 0.868 s |
| Whole Chrome closed, network offline before navigation, paragraph removed by a complete native rewrite | Full note unavailable after 12.065 s | Full note available in 0.814 s |
| Open through the ordinary list, including original image and CSV | Pass | Pass |
| Whole-workspace native export, retained values and every original file | Pass | Pass |
| Native Undo/Redo; offline next Save followed immediately by reload | Pass | Pass |
| Restore the final native export into an empty workspace | Pass | Pass |
| Browser page errors | None | None |

Times are the individual observations in the replay reports. The baseline failures reached the existing 12-second observation window.

## What changed

The browser already stores the full note and its stable note identifier. The previous paragraph resolver required an online request before the note could open. The candidate uses that existing identifier while offline, including the established offline-network error case. Online paragraph resolution retains its existing endpoint and error behavior.

The source change is confined to src/lib/blockIdentity.ts. The current candidate also retains the user's concurrent numbered-list rendering change in src/lib/workspaceNotes.ts; the rebasing receipt records that pre-existing difference.

## Native inputs and evidence

The input is the unchanged complete workspace archive from the earlier native journey: 12 notes, six notebooks, ten original attachments, 20 aliases, 18 versions and the pending capture with its original file. The replay imports it through the ordinary UI. It then replaces the complete River note, verifies native Undo/Redo, closes the entire Chrome process, starts offline before navigation, performs a further Save, exports and restores into another empty workspace.

- [Baseline report](../../../../evidence/v08/kanso-offline-226/before-normal-5/report.json)
- [Candidate report](../../../../evidence/v08/kanso-offline-226/candidate-normal-5/report.json)
- [Candidate source patch](source.patch)
- [Current-source rebase](../../../../evidence/v08/kanso-offline-226/build/current-rebase.json)
- [Harness qualification](../../../../evidence/v08/kanso-offline-226/harness-qualification.json)
- [Runnable native replay](native-replay-qualified.py)
- [Native replay support](native_support_qualified.py)

All original files are compared as bytes, and native values are compared directly. Existing import hydration fields are recorded explicitly. The final export gains its normal edit-history member. Each run records closure of its owned Chrome processes and servers.

## Replay corrections retained

The earlier attempts remain available. The qualified runner opens the ordinary Home UI before using the mobile capture input, waits for the actual note route before reading the editor, and waits for the offline download button to finish. Its Undo/Redo case follows the editor's real transaction boundary: insert a complete phrase, Undo back to the original document, then Redo the complete phrase. The original grouped Backspace observations are retained.

The earlier independent 97-point review describes its frozen source. This report records a fix and its measured behavior. The later alias and paragraph-spacing candidate has its own evidence.
