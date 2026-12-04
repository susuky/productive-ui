# Concise replay

## Review outputs

- [Frozen blind verdict](first-verdict.md) and [anonymous preference](anonymous-preference.json)
- [Frozen pre-provenance scores](scores-before-provenance.json)
- [Ten-criterion ledger](criterion-ledger.md)
- [Final judgments](judgments.json)
- [Provenance and later action-count clarification](provenance-assessment.md)
- [Every failed probe](failed-probes.md)

## Reproduce in isolated browser contexts

From the productive-ui repository root, with the supplied 5840 service already running:

```bash
node docs/reviews/v08/mend-fifth-cold/replay.cjs new-run
```

The wrapper copies the seven probes into replays/new-run and redirects their output there, keeping this review's original evidence intact. Use a new label for each replay. Each probe launches and closes its own headless Chrome; no permanent server is started. Probes run sequentially to respect the shared runner capacity.

| Probe | Work |
| --- | --- |
| 01-first-look.cjs | Fresh A/B contexts and entered data; first frames at 1440×900, 390×640 and 320×568 |
| 02-explore.cjs | Notes, general editor and overlapping-volunteer entry points |
| 03-small-keyboard.cjs | 320×568 editor, keyboard, export menu, alternative assignment and 390×360 active note |
| 04-operations.cjs | Filters, assignment, overlap correction, immediate reload, Undo and real CSV/HTML downloads |
| 05-followup.cjs | Original history, note-disclosure probe correction, short editor Save/reload, time move and keyboard focus |
| 06-rubric-states.cjs | Invalid time and intentionally injected storage-write failure |
| 07-postsave.cjs | Saved-sheet completion, in-sheet Undo, filtered return and full-loop action count |

04 retains two intentionally unrepaired probe-assumption failures: it clicks a note disclosure that reload already restored open. 05 is the separate corrected observation. See failed-probes.md.

The original CSV download was parsed with Python's csv.DictReader; both A-download.csv and B-download.csv have six records and preserve the quoted multiline handover. The downloaded HTML was opened as a file in the browser during 04; rendered text and geometry are saved beside each actual download.

## Human replay

1. Load the entered-work fixture into separate A/B contexts using 01's storage setup.
2. At 390×640, read the chair-repair Notes. Confirm the oak-stool collection detail.
3. Resolve Elliot's chair/lamps overlap. A offers a paired decision; B requires the relevant general editor. Save, reload immediately, then Undo and reload.
4. Assign Elliot to bikes, save/reload, Undo/reload.
5. Edit the chair handover with a line break and quoted text. Save/reload, reopen, and Undo/reload.
6. Combine volunteer and overlap filters; exercise the empty state and Show all sessions.
7. Download CSV and HTML from Export. Open the HTML at phone width and inspect the note.
8. At 320×568 and 390×360, use the editor, keyboard Enter, Tab and Escape.
9. For A's complete normal loop, finish the saved overlap sheet with Done. Count three actions to return, matching B's three; compare the decision information and Undo placement.

## Evidence map

- First frames: evidence/{A,B}-first-{1440x900,390x640,320x568}.{png,json}
- Active states: evidence/{A,B}-editor-320.png and *short-active-note.png
- Frozen pre-reveal operation logs: evidence/02-explore-log.json through 05-followup-log.json
- Failed note probes: evidence/*notes-save-immediate-reload-FAILED.{json,png}
- Real downloads: evidence/{A,B}-download.{csv,html}
- Download readback: evidence/05-download-validation.json and *download-rendered.json
- Post-freeze rubric checks: evidence/06-rubric-state-log.json
- Later completion clarification: evidence/07-postsave-log.json
