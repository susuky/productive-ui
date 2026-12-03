# Productive UI Arena

[Open the report](arena/index.html) · [Protocol](../arena/protocol.md) · [Task prompt](../arena/tasks/queue/TASK.md) · [Arm definitions](../arena/competitors.json)

Arena evaluates a delivered interface by completing its task in a real browser. Every report publishes the checks, failures, matching screenshots and environment. An original repair challenge supplies a common starting point for no-skill and skill-assisted agents.

## Run a candidate

```bash
mkdir -p .artifacts/arena/my-candidate
cp arena/tasks/queue/index.html arena/tasks/queue/TASK.md .artifacts/arena/my-candidate/
```

Give a fresh agent the task and candidate directory. Keep model, tools and budget the same across arms. The evaluator stays outside the agent's input.

```bash
node scripts/arena-evaluate.mjs --candidate .artifacts/arena/my-candidate --id my-run --arm productive-ui --publish
```

A failed task produces exit code 1 and a full report. This is expected when evaluating the original fixture. Set `BROWSER_CHANNEL=chromium` if using Playwright's installed Chromium.

## What the result means

Each task check has an observed result and its failure text. The queue challenge checks search/selection, saved owners, filters, archive recovery, CSV records and values, storage failure, keyboard access, rendered contrast and phone layout.

The original fixture has its own `fixture-baseline` label. An actual fresh-agent run uses `agent-evaluation` with its skill arm, model and revision. A real-product before/after case uses `product-case`.

Visual preferences are collected through the report's blind review. Choices stay in the reviewer's browser and export as JSON. A public comparison needs independently collected votes and repeated candidate generation under matching conditions.

## Add another task

Supply a small app snapshot, original sample data, a user-facing task prompt and an evaluator that exercises the public interface. Include the relevant saved outcome, a recovery route and a narrow screen. Review the source and data before publishing a real-product case.

## Published pilot and feedback

The first matched pilot used fresh agents with the same task, model label and requested 360-second target: no skill passed 10/11 checks, Productive UI 9/11, and Impeccable 9/11. All candidate sources and failures are published.

A revised Productive UI skill was exercised in a separate development iteration after an interrupted connection and reconstruction. It passed 11/11. Its 794.7-second total wall time and resumed conditions are recorded separately. Read the [evaluation standard](evaluation-standard.md) for the input revisions, evaluator corrections, and exact interpretation.
