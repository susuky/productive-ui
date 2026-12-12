# MEND — Repair café volunteer scheduler

[Review overlaps in MEND](https://susuky.github.io/productive-ui/apps/mend/?overlaps=1) · [Illustrated rota guide](https://susuky.github.io/productive-ui/apps/mend/volunteer-rota/) · [Finished schedule](https://susuky.github.io/productive-ui/apps/mend/volunteer-rota/rota.html)

MEND is a free browser planner for a six-session repair café. Organisers can resolve double bookings, find cover and hand an editable rota to a second phone without an account. The example uses four fixed volunteers at Oakfield Community Hall on 5 December 2026. You can edit times, session names, workbenches, assignments and notes. Adapt the [CSV](volunteer-rota/rota.csv) for a different team or date.

## Resolve two double bookings

1. Start with [the original workspace](sample.json). A fresh browser opens with the same six sessions. Selecting **Overlaps** shows four affected sessions.
2. Tap Priya’s 45-minute overlap. Keep her on **Toasters & kettles** and choose **Save assignment**. Marta stays on clothes.
3. Tap Elliot’s 15-minute overlap. Keep him on **Chairs, stools & small fixes**. Priya stays on lamps. Save and check **6/6 covered** and **0 overlaps**.
4. Select **Show all sessions**. Tap **Notes**, then the note itself on a phone. Click the visible note on desktop. Choose **Save note**.

To leave the sole volunteer on the other session, check **Available cover** for someone free throughout the released session. Confirm their skill and save both assignments. If times are flexible, **Edit → Move** suggests a shared free slot when one fits. **Undo** reverses the last saved change, even after a reload.

## Hand over to another phone

- **For the next organiser**, use **Files → Download workspace (.json)**. Send the file and the [planner link](https://susuky.github.io/productive-ui/apps/mend/) to the other phone. Saves live in this browser. The link carries only view settings.
- **On the receiving phone**, choose **Files → Open workspace…**. Check the filename, session and draft counts, coverage and overlaps. Confirm **Open workspace** to replace this browser’s rota. Pick **Resume** to finish an editor draft. Download a fresh workspace to send updates back.
- **For volunteers**, send the standalone **Shareable schedule (.html)**, use **Print schedule** or export **Spreadsheet (.csv)** with saved notes and overlap details. Select **Everyone** and clear the overlaps filter before printing the full rota.

Try [the worked handover](volunteer-rota/handover.json). It contains all six staffed sessions, the saved chair collection note, Elliot’s filter, two expanded notes, four undo snapshots and one unfinished note for **Last fixes & a second look**. Closing a note with **×** keeps the draft. **Cancel** discards it. Finish the note and compare the [completed rota](volunteer-rota/rota.html).

## Run locally

Serve the Productive UI `docs/` directory and open `/apps/mend/`. The planner uses JavaScript, browser local storage for the saved schedule and session storage for editor drafts. A workspace download carries both, plus undo history and the current view.

[Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/mend) · [MIT licence](https://github.com/susuky/productive-ui/blob/main/LICENSE)
