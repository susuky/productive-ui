# MEND — Repair café volunteer scheduler

[Open MEND](https://susuky.github.io/productive-ui/apps/mend/) · [Show double bookings](https://susuky.github.io/productive-ui/apps/mend/?overlaps=1) · [Starting workspace](sample.json) · [Handover workspace](handover.json) · [Source by susuky](https://github.com/susuky/productive-ui/tree/main/docs/apps/mend)

Use MEND to resolve volunteer clashes on a Saturday repair café rota and hand the editable schedule to another organiser. The supplied event has six sessions, four volunteers and two double bookings. Select **Guide** beside the volunteer filter to follow the example in the app.

## Keep every bench staffed

Start with the 5 December example. If you already have work on this device, download **Files → Workspace (.json)** before opening the [starting workspace](sample.json). Opening another file replaces the current schedule and drafts.

1. Select **Overlaps**. Four sessions appear because two volunteers have overlapping shifts.
2. **Keep the crew.** Priya is on Toasters & kettles until 10:45 and Clothes worth keeping from 10:00. Select **Edit** on Clothes, then **Move 10:45** and **Save**. The shared slot runs until 12:15, keeping Priya and Marta for all 90 minutes.
3. **Keep the times.** Select Elliot’s 15-minute overlap. Keep him on Chairs, stools & small fixes and choose **Save assignment**. Priya stays on Lamps & little electronics. When removing a volunteer leaves a bench empty, choose a replacement from **Available cover**.
4. Choose **Show all sessions**. Check that six sessions have cover and zero overlaps remain. Availability uses assignments on this rota. Check the volunteer’s skills before arranging cover.

Use **Edit** to adjust times, volunteers, session names, workbenches or notes. Closing an editor with **×** keeps a draft. **Undo** restores the preceding saved change, including after reloading.

## Pass the work to a second phone

1. Tap the note under **Bikes back on the road**. On a phone, expand **Notes** first. Enter “Collect the pump from the courtyard at 12:30.” Choose **×** to leave a draft.
2. Download **Files → Workspace (.json)** and transfer the file privately to the next organiser. It includes all six sessions, saved notes, undo history, session and note drafts, filters and expanded notes. A page link carries the view alone.
3. Open [MEND](https://susuky.github.io/productive-ui/apps/mend/) on the second phone. Use **Files → Open workspace…** and select the downloaded file. Check the counts before opening. The [handover example](handover.json) shows six staffed sessions, zero overlaps and one draft.
4. Tap **Resume** on Bikes or the draft count at the top. The count also opens drafts hidden by a filter. Choose **Save note** and reload to see the saved reminder. Send a fresh workspace when handing over again.

The handover example was exported on 12 December 2026 using the steps above in Chromium at 390 × 844. A separate 360 × 800 browser context opened that download, resumed the note and saved it. Two undo actions restored the earlier 15-minute clash.

## Share or print

**Shareable schedule (.html)** opens independently in a browser. **Spreadsheet (.csv)** lists all sessions, times, volunteers, saved notes and overlap details. **Print schedule** opens the browser’s print dialog. Use the workspace file for editable handovers.

## Run locally

Serve the Productive UI `docs/` directory and open `/apps/mend/`. MEND uses local storage for saved changes and session storage for drafts. Export the workspace before closing the tab to carry drafts forward.

[MIT license](https://github.com/susuky/productive-ui/blob/main/LICENSE)
