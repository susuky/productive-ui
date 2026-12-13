# MEND · Repair café volunteer scheduler

[Open MEND](https://susuky.github.io/productive-ui/apps/mend/) · [Resolve two clashes](https://susuky.github.io/productive-ui/apps/mend/?overlaps=1) · [Phone handover guide](https://susuky.github.io/productive-ui/apps/mend/handover.html#phone)

Use MEND to amend a six-session repair café rota and pass the work to another organiser without an account. This planner uses four named volunteers and one fixed event at Oakfield Community Hall on 5 December 2026.

## Resolve the double bookings

[Start with the original workspace](sample.json). A fresh browser opens the same rota. If you have work to keep, save your workspace before loading a different file.

1. Under **Overlaps**, select Priya’s 45-minute clash. Keep her on Toasters & kettles, then select **Save assignment**. Marta stays on Clothes worth keeping.
2. Keep Elliot on Chairs, stools & small fixes during his 15-minute clash. Priya stays on Lamps & little electronics. After saving, verify **0 overlaps** and **6/6 covered**. One volunteer per session counts as covered. Compare the [saved rota](rota.csv).
3. If you keep Elliot on Lamps instead, choose **Available cover** for Chairs and check their skills. To keep the entire Clothes crew, use **Edit → Move** on that session in the original rota. The suggested 10:45–12:15 slot fits both volunteers.

Choose **Show all sessions** to return to the rota. Open **Edit** to change times, volunteers, name, workbench or notes. Select a volunteer to filter the list.

## Hand over an editable schedule

1. Click a note, expanding **Notes** first on phones. **Save note** commits the change. Closing with **×** keeps a draft for **Resume**. **Discard** removes the note draft. In the session editor, **Discard** removes that editor’s unfinished changes and keeps a separately edited handover note; **×** and Escape keep it. Use the session’s **Edit** button to change its time while a note is unfinished. The draft count and note button resume the note. Editing Session notes keeps the independent handover draft. Saving either editor keeps different unfinished text in the other; matching text is already saved. Open editors then follow subsequent saved changes to that text. Drafts retain changes to separate fields or sessions across tabs. When another tab discards or replaces a draft, fields you resumed return to their saved values. Fields you edited here keep your changes. On HTTPS or localhost, two tabs can save a time and a handover note at the same moment, even for the same session. Undo restores one saved change at a time, in reverse order. Saving a form that already matches the rota leaves Undo unchanged.
2. To transfer the work, choose **Files → Save workspace (.json)** and send that file privately to the next organiser. It includes all six sessions, undo history, unfinished session and note drafts, the current filters and expanded notes.
3. On the other phone, choose **Files → Open workspace…**, select the file, review the preview and confirm replacement. Tap the draft count at the top to resume even when a filter hides the session. Save the note, reload and choose **Show all sessions** if the draft was outside the filter. **Undo** restores the preceding saved state.

Try the [working handover](handover.json) with one saved Chairs note, an unfinished Last fixes note and the Overlaps filter active. Follow the [worked example](handover.html) to reproduce both downloads. Pass a fresh file after further changes. The devices keep separate copies.

**Shareable schedule (.html)** opens independently in a browser. **Spreadsheet (.csv)** includes all saved sessions, times, volunteers, notes and overlap details. **Print schedule** uses the browser print dialog. Save drafts before sharing the finished schedule.

## Run locally

Serve the Productive UI docs directory over HTTP and open /apps/mend/. In a preview mounted at /productive-ui/ use /productive-ui/apps/mend/. MEND keeps the schedule, undo history and unfinished drafts in local storage. Reopen MEND in the same browser profile to resume. Use the same URL to restore the filters and expanded notes.

[MEND source by susuky](https://github.com/susuky/productive-ui/tree/main/docs/apps/mend) · [Application source](assets/app.js) · [Original request](../../studies/current-input/continuation/TASK.md) · [MIT license](LICENSE)
