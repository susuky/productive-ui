# Productive UI Arena

Find a skill for the work, inspect the original attempts, or run a comparison with the same conditions.

- [Public directory and results](../docs/arena/index.html)
- [Protocol and admission conditions](protocol.md)
- [Maintainer sources and available arms](competitors.json)

## Run an arm

Choose a task with `--task`. Each one has a different starting point and its own checks.

| Task | Starting point | What to try |
| --- | --- | --- |
| [checkin](tasks/checkin/TASK.md) | Six names and tickets, no app | Check in the right Bell, correct the choice and inspect the full CSV |
| [queue](tasks/queue/TASK.md) (default) | A queue with eight records | Repair selection, assignment, archive, undo and navigation |
| [handoff](tasks/handoff/TASK.md) | A [working queue](../docs/arena/candidates/queue-v08-productive-ui-1/index.html) | Reassign a selection, restore different prior owners and verify both exports |
| [seed-library](tasks/seed-library/TASK.md) | Six seed lots, no app | Give packets from the correct variety, undo after reload and export all stock |
| [studio-ledger](tasks/studio-ledger/TASK.md) | A working eight-invoice register | Preserve cents and currencies through partial payment, client edit and undo |
| [audio-regions](tasks/audio-regions/TASK.md) | The pinned AudioMass editor | Add named passages while retaining audio playback, editing and export |
| [observing-night](confirmation/observing-night/TASK.md) | A seven-target observing plan | Reorder, record a result, correct it after reload and transfer the complete night |
| [fossil-catalog](confirmation/fossil-catalog/TASK.md) | A working specimen catalog | Preserve prior edits, compare picks across filters and export corrected records |
| [path-alternatives](confirmation/path-alternatives/TASK.md) | The pinned Angular SvgPathEditor | Save named outlines, compare them in the real canvas and restore either for editing |
| [seating-plan](third-cohort/seating-plan/TASK.md) | A community seating plan | Place, swap and return guests while preserving seat restrictions and names |
| [night-rail](third-cohort/night-rail/TASK.md) | A working train timetable | Compare departures, retain favorites and transfer a corrected journey |
| [contrast-palette](third-cohort/contrast-palette/TASK.md) | A mature color tool | Compare and save named color pairs without losing precise color controls |
| [court-score](fourth-cohort/court-score/TASK.md) | Table-tennis match data, no app | Score deuce and match wins, undo across games and resume the full history elsewhere |
| [bakery-pickup](fourth-cohort/bakery-pickup/TASK.md) | A working pickup list | Record partial collection, correct quantities and transfer every order and note |
| [trail-signs](fourth-cohort/trail-signs/TASK.md) | The pinned Nayuki QR generator | Edit four signs, download an offline A4 sheet and retain the expert generator |

The [confirmation setup](confirmation/README.md) explains the SVG editor build and the two-arm, three-repetition study. For a published task, new CLI preparations are labeled public practice.

From the repository root with Node.js and Playwright installed

```bash
node scripts/arena-run.mjs prepare --task queue --arm oil-ui --id oil-ui-queue-1 --cohort queue-2026-12
```

This copies the public queue fixture into an isolated candidate directory and creates `.artifacts/arena/oil-ui-queue-1/run.json`. Fill the actual model, model settings, tools, skill revision, fixture revision and budget before generation. Give a fresh agent only its candidate TASK.md, candidate files and selected skill. Keep evaluators and other candidates outside that context.

After the agent finishes, record its actual elapsed time, status, interruptions and files used:

```bash
node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/oil-ui-queue-1/run.json
```

Unpublished evaluations stay under `.artifacts/arena/evaluations/`. The evaluator starts and closes its own local server. The default is installed Chrome. The December 12 domain observations used Chrome 152.0.7977.82. Use that browser for a matched replay. The first domain evaluator supports `BROWSER_CHANNEL=chromium` for a separate browser observation; retain its actual version. The confirmation evaluator requires its frozen Chrome version.

To publish an existing observation and its frozen submission, without rerunning generation or evaluation:

```bash
node scripts/publish-arena-run.mjs --report .artifacts/arena/evaluations/oil-ui-queue-1/runs/oil-ui-queue-1.json
node scripts/render-arena-directory.mjs
node scripts/render-arena-index.mjs
```

**For unfamiliar-domain tasks, evaluate privately first.** Run `node scripts/arena-run.mjs evaluate --metadata` with the domain run metadata. Keep `builder-report.md` or `builder.md` next to the candidate directory. Then run `node scripts/publish-arena-run.mjs --report` on the saved observation before rebuilding the directory and index. The publisher retains the exact observed JSON under `original-runs/`, copies the submitted source tree and builder notes, and keeps screenshots and downloads. It skips dotfiles and `node_modules`.

For a new run, `evaluate --publish --publish-source` can write a preview directly to the public directory. The domain evaluator copies only selected file types in this mode. It omits files such as `TASK.md` and `REGIONS.md` and does not create a separate raw report or copy the builder notes.

When a UI needs a new selector adapter, retain the original report and source. Give the replay a new ID, `replayOf` pointing to the first evaluation, and an `adapterChange` explanation. Publish the original before its replays. Arena shows both outcomes and counts the submission once. A new anonymous comparison uses the latest available evaluation per original submission and requires matching task, repetition and evaluator. Previously judged packets retain their recorded observation IDs.

To reproduce a published submission, copy its `docs/arena/runs/ID.json` into a temporary metadata file, choose a new replay ID and retain the original ID in `replayOf`. Its `candidate` points to the published source in this checkout. Evaluate that metadata with the command above. Source files and semantic expectations stay unchanged.

Use a new ID for every attempt. The wrapper refuses to overwrite an existing public report. A failed task check produces a nonzero exit code and still preserves the report.

## Preserve unavailable and failed attempts

Set status to dependency-unavailable or generation-failed in the metadata. Record the actual dependency observation or interruptions, then:

```bash
node scripts/arena-run.mjs record --metadata .artifacts/arena/oil-ui-queue-1/run.json --publish
node scripts/render-arena-directory.mjs
node scripts/render-arena-index.mjs
```

These records have no task score. Service-assisted arms use separate conditions and name the service that was available or unavailable.

## What is measured

The public queue is a practice fixture with eleven task checks. The frozen December 4, 2026 batch used queue-v1.4.5; its inputs and observations stay unchanged. New runs use the current queue-v1.4.6 adapter and belong to a new cohort. The original queue-v1.3 entry remains available as scripts/arena-evaluate.mjs for historical reproduction.

Repeat each arm at least three times under the same model, tools, starting code and total budget. Record all attempts, including failed generation and missing services. A combination uses the same total budget and lists every skill.

For a claim about another domain, add its task, fixture and outcome evaluator and rerun each arm in fresh contexts. Mark held-out tasks as holdout only when builders have not seen their answers or evaluator. The [workshop and handoff comparison](../docs/arena/review.md) covers two additional public practice tasks. Read each result with its own starting point, evaluator and observed times.

## Verify the report

```bash
VERIFY_OUTPUT_DIR=.artifacts/arena-check node scripts/verify-arena.mjs
node scripts/verify-arena-run.mjs
python3 scripts/test-build-pages.py --browser
```

The report works offline. It separates task checks, actual failures, generation conditions and local blind-review votes. Candidate generation uses your chosen agent; these scripts do not start model calls.

## Unfamiliar-domain cohort

The [frozen protocol](domain-protocol.json) and [task manifest](DOMAIN_TASKS.md) specify the December 12 cohort. Each of the three domains has four conditions and three independent repetitions: the installed Productive UI baseline, the candidate core, Anthropic Frontend Design and no added skill. Fresh native agents use gpt-6.3-astra with max reasoning and the same 600-second requested target. Host instructions and advertised skill names remain common context. Token usage stays null because this host does not expose it.

The source was unfamiliar at first generation; these published tasks are practice inputs for subsequent runs. Read original failures alongside separately named evaluator replays. Task outcomes, anonymous visual preference, observed work intervals and actual model usage are separate measurements.

The [study view](../docs/arena/domain-study.html) combines original submissions, evaluator replays and anonymous comparisons. Regenerate it with `python3 scripts/render-domain-study.py`. Prepare anonymous A/B inputs with `python3 scripts/prepare-arena-review.py`; preserve the generated mapping until judgments are saved, then publish the mapping alongside the original verdicts. Each of the nine matched pairs receives one task-ease and one visual-craft decision across all three viewports and both states.

### Reproduce the recorded anonymous inputs

Once all nine original judgments are saved, publish them together with:

```bash
python3 scripts/publish-arena-reviews.py
python3 scripts/render-domain-study.py
node scripts/render-arena-directory.mjs
node scripts/render-arena-index.mjs
```

The review publisher requires all nine verdicts before revealing any arm. It preserves each original verdict and review, the selected observation IDs, linked six-state inputs, operated-flow evidence and the recorded A/B assignment. Three independent fresh AI reviewers each judge the three tasks in one repetition. These are nine paired task judgments from three AI reviewers.

After publication, recreate the same source and screenshot packets in a new directory:

```bash
python3 scripts/prepare-arena-review.py --mapping docs/arena/domain-review-map.json --output .artifacts/recreated-anonymous-inputs
```

Each review's `input-links.json` maps its original opaque input filenames to the retained public source and observations. Already-retained screenshots are linked rather than duplicated in every review folder. Adapter replays retain the same first submitted source and never add to the number of independent generations.

### Verify actual publication output

Pages scopes each preview's browser storage so independent submissions can share one site. Verify the actual build with the original semantic evaluator:

```bash
python3 scripts/build-pages.py --destination .artifacts/publication-check/site
node scripts/verify-published-domain-cohort.mjs .artifacts/publication-check/site .artifacts/publication-check/results
```

This runner operates all frozen unfamiliar-domain submissions in fresh browser contexts, with the published storage namespace. It records checks, actions and any errors. Failed-stage artifacts remain; successful duplicate screenshots and exports are removed. These are development-validation records and do not count as new model generations, anonymous votes or additional repetitions.

## Later unfamiliar-domain cohorts

The [third protocol](third-cohort/protocol.json) and [fourth protocol](fourth-cohort/protocol.json) each freeze three different starting points, two installed guides and three fresh repetitions per guide. Open their [third](../docs/arena/third-study.html) and [fourth](../docs/arena/fourth-study.html) study views for the exact source revisions, original attempts and evaluator replays. Keep each guide revision and cohort separate when interpreting the result.

The fourth evaluator checks table-tennis service and match history, exact bakery quantities across an upgrade and transfer, and independently decoded on-screen, offline and printed QR symbols. It uses the same Chrome, Node and Playwright versions named in the protocol. The print check also uses the installed Poppler commands `pdfinfo`, `pdftotext` and `pdftoppm`; the independently licensed jsQR decoder is retained with the fixture controls.

Prepare the fourth anonymous inputs only from the recorded submitted sources and observations:

```bash
python3 scripts/prepare-arena-review.py --output .artifacts/fourth-blind --protocol arena/fourth-cohort/protocol.json --task-root arena/fourth-cohort --pair-prefix fourth-pair
```

Keep the reserved assignment private until all nine verdicts and their operated observations have been saved. This cohort requires all 18 first outputs before judging. Replaying a selector adaptation retains the first source and does not add a repetition.

To check the actual Pages build for the fourth cohort:

```bash
python3 scripts/build-pages.py --destination .artifacts/fourth-pages-stage
node evidence/arena-publication/replay-fourth-published.mjs .artifacts/fourth-pages-stage .artifacts/fourth-publication-check
```

The controller first completes CR-102 in the original bakery, using the same storage namespace as its published upgrade. It then runs the frozen outcomes against each built submission. It retains actual downloaded files and full observations; duplicate passing screenshots are discarded. The output is a publication check, with model usage left null.
