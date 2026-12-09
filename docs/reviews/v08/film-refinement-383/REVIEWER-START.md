# Film 383 — reviewer start

## Candidate

The single after candidate is `.artifacts/film-refinement-383/frozen`:

- `final-source/`: editable front-end source.
- `dist/`: the exact served front-end files.
- `server.py`, `start.sh`: local server.
- `design-skill/`: complete frozen Skill from 374 (60 files).
- `final-native-work.json`: complete native workspace.

Start from the repository root:

```bash
FILM_PORT=27260 bash .artifacts/film-refinement-383/frozen/start.sh
```

Open `http://127.0.0.1:27260/` in a new browser profile. Use the data menu in the top bar to export the empty workspace, then restore `final-native-work.json`. The final dataset contains 22 orders, 147 history entries, 7 drafts, 42 original files, 135 undo entries, and 1 redo entry.

For a controlled before/after comparison, use two empty profiles and restore the same `.artifacts/film-refinement-383/inputs/complete-native-375.json` into both candidates. The fixed before source and its original Skill are under `.artifacts/film-refinement-383/before`. Serve before on 27265 and after on 27260 with separate data directories under the owned artifact root.

The original 351 full input is `inputs/original-complete-native-351.json`. The fixed before candidate also retains its own complete `final-native-work.json`. Browser test profiles and reproducible runtime directories were removed after process shutdown to reclaim disk.

## Records

Manual replay: `docs/reviews/v08/film-refinement-383/REPLAY.md`.
Actual operation source: `docs/reviews/v08/film-refinement-383/steps/` and `evidence/v08/film-refinement-383/controller.jsonl`.
Screenshots, measurements, traces, native exports and failure observations: `evidence/v08/film-refinement-383/`.

All three owned directories form the handoff. No additional archive was generated following the disk-reclamation instruction.
