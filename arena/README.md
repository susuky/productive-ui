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

From the repository root with Node.js and Playwright installed

```bash
node scripts/arena-run.mjs prepare --task queue --arm oil-ui --id oil-ui-queue-1 --cohort queue-2026-12
```

This copies the public queue fixture into an isolated candidate directory and creates `.artifacts/arena/oil-ui-queue-1/run.json`. Fill the actual model, model settings, tools, skill revision, fixture revision and budget before generation. Give a fresh agent only its candidate TASK.md, candidate files and selected skill. Keep evaluators and other candidates outside that context.

After the agent finishes, record its actual elapsed time, status, interruptions and files used:

```bash
node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/oil-ui-queue-1/run.json
```

Unpublished evaluation stays under `.artifacts/arena/evaluations/`. Set BROWSER_CHANNEL=chromium to use Playwright Chromium; the default is installed Chrome. The evaluator starts and closes its own local server.

To publish the reviewed candidate and every observed check:

```bash
node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/oil-ui-queue-1/run.json --publish --publish-source
node scripts/render-arena-directory.mjs
node scripts/render-arena-index.mjs
```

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
```

The report works offline. It separates task checks, actual failures, generation conditions and local blind-review votes. Candidate generation uses your chosen agent; these scripts do not start model calls.
