# Productive UI Arena

Run the same working-interface task with different skills, then evaluate the delivered files.

```bash
mkdir -p .artifacts/arena/my-candidate
cp arena/tasks/queue/index.html .artifacts/arena/my-candidate/
cp arena/tasks/queue/TASK.md .artifacts/arena/my-candidate/
# Give a fresh agent TASK.md and this directory, with the chosen skill.
node scripts/arena-evaluate.mjs --candidate .artifacts/arena/my-candidate --id my-run --arm productive-ui
```

Use `BROWSER_CHANNEL=chromium` with Playwright Chromium, or installed Chrome by default. The evaluator opens its own temporary local server and closes it afterward.

Pass `--metadata path/to/run.json` to include observed model, budget and cost data. See [run.example.json](run.example.json). The run is written to `docs/arena/runs/<id>.json` with matching screenshots. Add `--publish` to include it on the [offline report page](../docs/arena/index.html).

The original fixture can be evaluated directly:

```bash
node scripts/arena-evaluate.mjs --candidate arena/tasks/queue --id queue-baseline --arm fixture-baseline --kind fixture-baseline --publish
```

[Protocol](protocol.md) · [Available arms](competitors.json) · [Queue task](tasks/queue/TASK.md)

The report separates task assertions, geometry, readability and anonymous visual votes. Candidate generation happens in your chosen agent; evaluator execution never starts paid model calls or production services.

Add `--publish-source` for an original isolated candidate to publish its HTML, CSS, JavaScript and local visual assets beside the run. Review the candidate directory before using this option.
