# Evidence guide — daily products cold review 7

All product records in this folder came from fresh fictional fixtures. No auth secret, browser storage state, or real user's training/note records is included.

## Review record

- [First verdict](../first-verdict.md): product judgments frozen before rubric, source/build identity, and outside calibration.
- [Machine-readable judgments](../judgments.json).
- [Criterion ledger](../criterion-ledger.md).
- [Identity and review scope](identity.json).
- [Kanso freeze timestamp](kanso-first-freeze.json), [Atlas freeze timestamp](atlas-first-freeze.json).

## Product captures

Every numbered capture has a PNG viewport screenshot and a matching TXT rendered body snapshot.

| Files | State |
|---|---|
| kanso-01–03 | Desktop exploration, 45-section editor, appended experiment |
| kanso-04–06 | 390 px reading, 320 px reading, 390×360 active editing |
| kanso-07–09 | Phone exploration, search match, empty search |
| kanso-10–12 | Related graph, chosen global scope/zoom, reload |
| kanso-13–18 | Empty canvas, two inserted notes, source, app Back, chosen 80% zoom and reload |
| kanso-19–24 | Browser Back, phone/narrow canvas, fit-all, phone insertion and selected new card |
| atlas-01–04 | Desktop/phone/narrow morning overview and continued training |
| atlas-05–11 | Short editing, completed set, return/reload, exact recorded values, narrow logger and next exercise |
| atlas-12–17 | 5/12 progress, overview editor/menu, saved and reloaded layout, phone saved layout |
| atlas-18–21 | Recovery, 7-day range, custom controls and applied 11/20–12/03 range |
| atlas-22–26 | Selected-night sleep, totals, narrow/desktop detail and recovery return/reload |

## Raw browser evidence

- Kanso [actions.jsonl](actions.jsonl), [raw output](kanso-raw-output.jsonl), [locator failures](failures.jsonl), [fixture process output](fixture-log.txt).
- Atlas [actions](atlas-actions.jsonl), [outcomes](atlas-outcomes.jsonl), [raw output](atlas-raw-output.jsonl), [tooling failures](atlas-failures.jsonl), [fictional fixture](atlas-fixture.json).
- [Browser error summary](browser-error-summary.json): no pageerror event was recorded in either app.

The Kanso locator attempts with incorrect accessible-name assumptions are retained. One final zoom text query was made after switching to mobile, where that desktop zoom control is hidden; the already saved mobile screenshots and browser-back state remain available. These were automation observations, not data-loss or navigation failures.

After the verdict freeze, the evidence lookup initially used Kanso's nonexistent `deployment.json` name, then read the actual `deployment-result.json`. That filename miss is retained in Atlas's raw log because the Atlas browser driver was the bounded process still open at the time.

## Official reference files

- [Obsidian official page capture](reference-obsidian-official-page.png), [original Canvas image](reference-obsidian-canvas-original.png), [viewed Canvas image](reference-obsidian-canvas-view.png), [page metadata](reference-obsidian-metadata.json).
- [Hevy official page capture](reference-hevy-official-page.png), [viewed original set-logging image](reference-hevy-set-logging-original.png), [page metadata](reference-hevy-metadata.json).
- [Download provenance](reference-downloads.json).

Both references are official promotional/feature-guide images; neither reference application was operated. The first Hevy element screenshot, `reference-hevy-set-logging.png`, still showed a loading spinner. It is preserved but not used as the visual reference; the downloaded original was inspected successfully.

## Replay

The original drivers were bounded browser probes with a 25-minute timeout and cleanup. Kanso's fixture server was a child process and was shut down in `finally`. Both observed probes exited 0. Existing app servers were unchanged.

The replay helper feeds the recorded UI attempts to the same driver in a new temporary output directory and fresh fictional fixture. It excludes report/file reads and writes plus the external-reference page work. It preserves original locator misses, so it is a replay of observations, not a zero-error test suite. The helper itself was prepared after the review and was not run as an additional acceptance pass.

Run from the existing authorized runner environment:

```bash
node docs/reviews/v08/daily-products-cold-7/evidence/replay.mjs kanso
node docs/reviews/v08/daily-products-cold-7/evidence/replay.mjs atlas
```

Kanso uses the explicit frozen `/tmp/kanso-v08/dist-iteration9`, free local ports, and a new private data directory. Atlas uses preview 3015 and creates a fresh synthetic account through the same permitted fixture. Its driver reads developer auth from the preview process environment without printing it. If the preview process ID changes, set `ATLAS_PREVIEW_PID`; an alternate preview address can be supplied as `ATLAS_REVIEW_URL`.

Driver output destinations support `DAILY_COLD7_OUT`; the replay helper always assigns a new temporary path, preserving the frozen review. Browser actions and product mutations are limited to each new fictional fixture/account.

## Assessment boundaries

The independent assessment covers the operated product loop and the listed viewports. The build/deployment and recording-unit results quoted in the ledger were existing artifacts read after the first verdicts. Forced browser network failures, physical mobile keyboard behavior, a matched competing-skill run, and a new prompt-to-delivery iteration were not part of this review.
