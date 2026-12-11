# Contribute a screen that works better

The most useful contribution starts with a real task and shows what improved.

1. Explain what someone is trying to finish and how often they do it.
2. Include the before and after at the same viewport, with the same data, state, and required features.
3. Show the result: a clearer decision, readable information, easier action, preserved work, or useful space.
4. Complete the task with the required input methods and on a narrow viewport. Exercise the affected empty, error, and recovery states.
5. Share measurements with their method and a runnable example.

Use the [showcase issue form](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml). Publish original sample data or material licensed for redistribution; replace private content before posting.

## Improve the skill

Keep `SKILL.md` focused. The 13 references hold detailed guidance for typography, color, layout, interaction, motion, design systems, platforms, charts, diagrams, accessibility, review, measurement, and evaluation. Link new guidance from the core and explain the task, decision, and observable consequence.

Keep the two portable browser functions in `skills/productive-ui/scripts/`. Tutorials, case studies, release materials, and demo assets belong outside the installable skill.

## Contribute an evaluation

Follow the [evaluation standard](docs/evaluation-standard.md) and [Arena protocol](arena/protocol.md). Submit:

| Item | Include |
|---|---|
| Task | Exact prompt, starting state, required result, supported devices, preserved actions |
| Sources | Fixture, candidate files, evaluator, skill sources, and exact Git revisions |
| Generation | Host model label, reasoning setting when exposed, tools, budget, and whether its limit was enforced |
| Effort | Actual generation time, tokens, and cost when exposed; otherwise `null` |
| Attempts | Every independent attempt, including failures and interruptions, with stable run IDs |
| Results | Full assertions, failures, screenshots, viewport, browser, selected data, and saved outcome |
| Rights | Original or licensed data, attribution, and redistribution terms |
| Reproduction | Commands and dependencies needed to repeat the run |

Start from [the metadata example](arena/run.example.json). Give builders the same task, code, tools, and budget; keep evaluator diagnoses and other candidates outside their input. Use fresh contexts for no-skill and skill arms. Follow each competitor's documented workflow.

Publish at least three independent repetitions per arm before comparing distributions. Label feedback iterations and resumed work separately with their actual conditions. When an evaluator defect is found, document the correction and rerun all affected arms without changing their candidate files.

Blind visual review pairs comparable runs that pass the task gates. Save task-clarity and visual-craft votes separately, with reviewer count, viewport, pair IDs, ties, and reasons.

For an existing product, include its reviewed source snapshot, synthetic fixture, before/after evidence, and UI patch. The [Codex Fleet case](docs/cases/codex-fleet.md) is a reproducible example.

## Work on the demos

```bash
python3 -m http.server 8765 --directory docs
```

Open `http://localhost:8765/`. The demo also opens directly from `docs/demo/index.html`.

Run the repository and browser checks locally before publishing:

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
npm run check:local
```

Install dependencies only when missing or changed. The local check uses temporary output, keeps the published evidence unchanged, and cleans up on exit. Run focused checks during development; run the complete suite once for a release candidate. GitHub Actions checks are manual-only. Publish the site and install branch only for an intended release, not on every push; the existing workflows remain available by manual dispatch. IndexNow can also be run locally with `scripts/submit-indexnow.py`.

Follow [the results page](docs/results.md) for screenshots and measurements. Keep before/after tasks equivalent. Exercise the changed behavior and refresh the observations and screenshots that describe it.
