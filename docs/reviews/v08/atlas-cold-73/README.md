# Atlas cold review 73

## Result

**84/100 — daily use: yes; world-class: no.**

The independent UI verdict is frozen in [ui-verdict.frozen.md](ui-verdict.frozen.md), with its original timestamp and score breakdown. [skill-verdict.md](skill-verdict.md) was written after that freeze and answers the four skill-adoption questions using the installed skill and nine current official repositories.

The exact input is `.artifacts/atlas-evolution-67/dist-integrated-actual`. The initial runs used empty workspaces and separate browser profiles at ports 22873 and 22874. The actual daily service and its data were not used.

## One-command replay

Run from the repository:

```sh
python3 docs/reviews/v08/atlas-cold-73/replay.py
```

The script creates fresh subdirectories inside the reviewer's own `.artifacts/atlas-cold-73/` and `evidence/v08/atlas-cold-73/`. It starts the permitted isolated launcher against the exact distribution and uses each empty workspace's synthetic access file through the visible login form. It imports the original native archive through the UI, replays the recorded actions, writes three complete field-level comparisons, closes its browsers and runtimes, and reports whether both ports are closed.

The replay fixes the browser's Date to 2026-12-06, the fixture's day, while normal browser timers run. This keeps the Today route reproducible on a later date. The original review used the actual date and its original timestamps are retained.

The original `browser-driver.cjs` and `evidence/v08/atlas-cold-73/actions.jsonl` retain the operated sequence. The replay makes its own driver copy. The historical driver's unused broad font helper is removed from that copy; the exercised typography method is the recorded direct-text/native-control method in the actions and layout script.

### Expected outcomes

- 16 records and 24 relationships at each import/export boundary.
- 2,785 recursively compared native leaf fields.
- Exact original data after first import/re-export, apart from explicit owner metadata.
- Exact intended note/set edits in the source, plus the four documented regenerated food-version fields.
- Exact source native data after transfer to a second empty runtime, apart from owner metadata.
- Actual session/meal middle edits, keyboard Undo/Redo, visible save, full browser close/reopen and offline-before-first-navigation restart.
- Forty fresh-reload layouts across 1440×960, 320×780, 390×480 and 390×844 at normal and true 2× text.

A recorded mobile action, `short-numeric-save-access`, expects the editor to remain after Save changes. The interface returns to history, so that historical action times out. The following actions inspect the history result, reopen the session and restore the intended value. The runner reports that known test-expectation failure explicitly and rejects additional failed actions. It never turns the timeout into a product-defect claim.

The first attempt to pipe the replay journal into the driver exposed an orchestration issue: readline was created before Chromium finished launching, so the command stream arrived before the async iterator. That attempt executed no UI action. Its directory and `attempt-note.json` remain. The corrected runner creates readline after launch.

## Evidence map

All paths below are relative to `evidence/v08/atlas-cold-73/`.

| Evidence | File |
| --- | --- |
| Entire browser action/output record | `actions.jsonl`, `browser-worker-output.jsonl` |
| First import field comparison | `compare-source-imported.json` |
| Final source field comparison | `compare-source-final.json` |
| Fresh-runtime transfer comparison | `compare-transfer-final.json` |
| Whole original/changed/Undo/Redo note values | `session-native-edit.json`, `meal-native-edit.json` |
| Whole-browser restart | `browser-reopen-online.json` |
| Offline before navigation | `browser-reopen-offline.json` |
| Offline edit and a second offline restart | `offline-native-edit.json`, `offline-edit-reopened.json` |
| True 2× note actions | `short-2x-real-action.json`, `short-2x-session-action.json` |
| All full notes and six sets in the transfer UI | `transfer-native-ui.json` |
| Forty layouts and actual text ratios | `layout-matrix.json`, `matrix-*-measure.json` |
| Full-page and viewport screenshots | `matrix-*.png`, numbered `01-*` through `38-*` |
| Desktop local collision | `desktop-brand-heading-overlap.json`, `38-desktop-2x-top-overlap-viewport.png` |
| Native RPE clipping | `font-boundary-details.json`, `37-phone-2x-rpe-viewport.png` |
| Nine official source snapshots and dates | `stage2-official/sources.json` and matching READMEs |
| Final cleanup and replay result | `cleanup.json`, latest `replay-*/replay-result.json` |

The matrix's original dialog-geometry selector looked for an explicit role attribute, so its dialog/control arrays are empty for native `dialog` elements. The subsequent operated note checks use the actual dialog role and record visible save-button geometry. The frozen judgment uses those verified actions and the screenshots.

## Files and ownership

- `protocol.md`: criteria established before examining the interface.
- `ui-verdict.frozen.md/json`: sealed Stage 1 judgment.
- `skill-verdict.md/json`: Stage 2 adoption and capability judgment.
- `compare-native.py`: archive reader and complete recursive field/relationship comparison.
- `layout-matrix.js`: fresh-reload, actual-text-scale matrix.
- `browser-driver.cjs`: original persistent-browser worker.
- `replay.py`: isolated end-to-end replay orchestration.

Remote task: `ef935ecd0d5b43969ac00c28f8864c93`. No git operations or product changes were made.

## Executed replay result

The corrected one-command replay completed all 35 recorded actions on 2026-12-06 at 12:19:55Z. It reproduced the three native boundaries (16 records, 24 relationships, 2,785 fields each), including exactly the four documented source version changes and zero transfer content differences. Both ports were closed. Full results: `evidence/v08/atlas-cold-73/replay-20261206T121752184003Z/replay-result.json`.
