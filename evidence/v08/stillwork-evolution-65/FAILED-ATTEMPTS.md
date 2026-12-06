# Retained attempts — Stillwork evolution 65

## Execution and replay setup

1. The runner rejected the first absolute working-directory argument before starting a command. The same durable task then started its worker with the project-relative working directory.
2. The first inline prototype submission produced no screenshots. The successful replay used saved CSS files and a short runner command.
3. The first benchmark helper attempted desktop navigation while the mobile conversation detail remained open. The complete failed benchmark JSON and `benchmark-failed-attempt-1.py` are retained in the task's artifacts. The helper now uses the visible Back control before choosing a record.
4. The first sample-cleanup replay toggled an already-open desktop workspace menu closed before Export. The source export and its intermediate native files remain. The export helper now observes the existing menu state and opens it only when needed.

## Observed candidate defects and repairs

- Short-phone contact dialog: the original Close button followed the entire name and email. At 390 × 480 with actual 2× text it required scrolling. `attempt-1-after-identity-390-short-text2x.png` retains the rendering. Close now shares the contact heading and was clicked through the actual UI.
- Failed Delete Undo: after an actual storage write failure, the first implementation had no Retry. `attempt-1-delete-undo-failed-write.png` and the first supplement JSON retain that outcome. The corrected Retry restores the original native fields.
- Saved document ID reuse: Delete ID 2 → reload → New initially created another ID 2. The first supplement result records `notReused: false`. The corrected allocator uses existing document activity and creates ID 3; the succeeding result records `notReused: true`.

The alternative B composition remains in the review directory. All per-run benchmark and supplement JSON files remain alongside the latest reports. No sealed score from another review was edited.
