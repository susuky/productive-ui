# Mend · Saturday repair café rota

Open `index.html` in a browser. All assets are local.

- Edit a session to change its time, workbench, notes or any of its four volunteers.
- Overlaps identifies double-booked volunteers; the editor shows availability while choosing people.
- Save changes stores the plan on this device. Undo restores the previous saved edit, including after reopening.
- Export downloads a self-contained HTML schedule or CSV. The HTML file can be opened directly on a phone or sent to the team. Print schedule opens the browser print dialog.

The fictional example is Saturday 5 December 2026 at Oakfield Community Hall. Six sessions, four volunteers, one uncovered session and one initial overlap provide a useful starting exercise.

## Evidence
`evidence/workflow-check.json` records the complete exercised journey. `evidence/final-check.json` records the focused final replay and rendered audits after the contrast correction. Both capture actual browser observations. `workflow-check.mjs` and `final-check.mjs` contain the checks. `browser-check.mjs` captures the compositions. The assigned skill is installed under `.agents/skills/productive-ui`.

The temporary preview server was owned by this trial and stopped before freezing. Browser scripts read its port from `server.json`; starting a new local server and updating that port is needed to replay HTTP checks. Direct local-file use was exercised separately.

`development/` retains the rejected volunteer-column composition. `NOTES.md` records the decisions and the exact scope of reference observation.
