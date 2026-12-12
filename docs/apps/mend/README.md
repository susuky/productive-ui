# MEND

Plan a six-session repair café, find volunteer overlaps and keep the handover notes with the work.

[Open MEND](https://susuky.github.io/productive-ui/apps/mend/) · [Example workspace](sample.json) · [Original request](../../studies/current-input/continuation/TASK.md)

## Use the schedule

Open a session to change its time, workbench, volunteers or notes. A shared free slot appears when an assignment overlaps. Select a volunteer or use **Overlaps** to focus the list. **Undo** restores the preceding saved change, including after reloading.

Click the note beside a session to read or edit handover details. Closing an editor keeps its unfinished draft, and **Resume** returns to it.

## Move to another device

1. Open **Files → Workspace (.json)**. The file contains all six sessions, the saved undo history, unfinished session and note drafts, and the current filter and expanded notes.
2. On the other device, open **Files → Open workspace…** and choose that file.
3. Review the session and draft counts, then open the workspace. Continue editing a draft or undo a saved change.

The included [example](sample.json) is a real download from a clean MEND workspace.

## Share or print

**Shareable schedule (.html)** downloads a complete, readable schedule that opens independently in a browser. **Spreadsheet (.csv)** includes all sessions, times, volunteers, notes and overlap details. **Print schedule** uses the browser's print dialog.

## Run locally

Serve the Productive UI `docs/` directory and open `/apps/mend/`. MEND uses the browser's local storage for the saved schedule and session storage for unfinished editor drafts. A workspace download carries both to another browser.

Source code is in this directory. [MIT license](../../../LICENSE).
