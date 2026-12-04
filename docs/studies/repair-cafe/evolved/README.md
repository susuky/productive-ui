# Mend · repair café rota

Open index.html directly in Chrome. All application assets are local.

Choose Edit on a session with an overlap, then choose the proposed time. The draft keeps the same volunteers and session duration. Save changes confirms it; Undo restores the previous rota. Session details & notes opens the title, workbench and note fields.

## Result
- Named overlapping repairs and a nearest shared free slot in the editor.
- Times and volunteer choices lead the phone layout.
- Original schedule, local storage key, notes, filters, Undo and exports retained.
- The final exercised fixture has six staffed sessions and zero overlaps.

## Evidence
- Same-fixture desktop: evidence/before-desktop.png and evidence/after-desktop.png.
- Same-fixture active desktop: evidence/before-editor-desktop.png and evidence/after-editor-desktop.png.
- Same-fixture phone: evidence/before-phone.png and evidence/after-phone.png.
- Same-fixture active phone: evidence/before-editor-phone.png and evidence/after-editor-phone.png.
- Short phone: evidence/short-phone-conflict.png and evidence/short-phone-save-failure.png.
- Completed schedule: evidence/completed-desktop.png and evidence/completed-phone.png.
- Downloaded outputs: evidence/mend-saturday-rota.html and evidence/mend-saturday-rota.csv.
- Entered and completed browser states: evidence/entered-work.json and evidence/completed-work.json.
- Actual completed data: evidence/completed-plan.json.
- Replay report and trace: evidence/replay-results.json and evidence/replay-trace.zip.
- Focused edge report: evidence/edge-results.json.
- Exact snapshots: evidence/before-source and evidence/after-source.
- Run record: run.json.
- Decision record: DECISIONS.md.
- Change patch: changes.patch.

## Replay
Use the installed Playwright at /home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs and Chrome channel chrome. Start a local HTTP server serving this directory, then run the replay with MEND_URL set to its origin. Example:

    python3 -m http.server 38989 --bind 127.0.0.1 --directory /tmp/productive-ui-v08-novice/repair-cafe-evolved
    MEND_URL=http://127.0.0.1:38989 node /tmp/productive-ui-v08-novice/repair-cafe-evolved/replay.mjs

The replay creates isolated browser contexts from the saved entered-work fixture. It exercises the baseline from evidence/before-source, then the improved application. The owned ephemeral server used for this delivery was closed at completion.
