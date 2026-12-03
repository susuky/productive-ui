# Contribute a screen that works better

The most useful contribution is a real task with a convincing before-and-after comparison.

1. Explain what someone is trying to finish and how often they do it.
2. Include the before and after at the same viewport, with the same data and features.
3. Describe the change: space reclaimed, an action made easier to find, a step removed, or work recovered.
4. Try the task with a mouse, keyboard, and a narrow viewport. Include the error or empty state affected by the change.
5. Share measurements with their method. Include a runnable example when possible.

Use the [showcase issue form](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml). Replace private content with sample data before posting.

## Improve the skill

Keep `SKILL.md` small. Add detailed guidance to the relevant reference and link it from the skill. Prefer a rule with an observable consequence over a style preference. Explain which task benefits and when a different choice fits.

## Work on the demos

```bash
python3 -m http.server 8765 --directory docs
```

Open `http://localhost:8765/`. The demo also opens directly from `docs/demo/index.html`.

Run the repository check and syntax checks:

```bash
python3 scripts/check.py
node --check docs/site.js
node --check docs/demo/demo.js
```

For screenshots and reproducible browser checks, follow [the results page](docs/results.md). Keep before/after tasks equivalent; fix new behavior in both variants unless that behavior is explicitly part of the comparison.
