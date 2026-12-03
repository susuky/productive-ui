# Productive UI

**Design software people can finish work in.** An Agent Skill for deliberate visual design, complete workflows, and browser evidence.

[**Live demo**](https://susuky.github.io/productive-ui/) · [**Codex Fleet case**](https://susuky.github.io/productive-ui/cases/codex-fleet.html) · [**Arena**](https://susuky.github.io/productive-ui/arena/) · [Usage guide](docs/guide.md) · [繁體中文](README.zh-TW.md)

## Install

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Use with Codex, Claude Code, Cursor, or another Agent Skills-compatible agent. The installed directory contains the core, 13 focused references, and two dependency-free browser functions. [Manual installation](docs/guide.md#manual-installation) · [Release](https://github.com/susuky/productive-ui/releases/latest)

```text
Use productive-ui on the screen I use most.
Open it and complete the main task. Measure the baseline.
Improve its hierarchy, readability, and interaction.
Preserve the work through navigation, saving, and recovery.
Repeat the task on desktop and mobile.
Show matching screenshots and actual results.
```

## An existing product, improved

[![Codex Fleet after: readable task titles and seven complete jobs](docs/assets/codex-fleet-after-desktop.png)](https://susuky.github.io/productive-ui/cases/codex-fleet.html)

Codex Fleet's job monitor was difficult to scan and lost the user's search on reload. We improved the actual frontend, replayed the same workflow against 36 original sample jobs, and applied the verified change while its services continued running.

| Observed result | Before | After |
|---|---:|---:|
| Complete jobs at 1440 × 900 | 4 | **7** |
| Complete jobs at 390 × 844 | 1 | **3** |
| Complete jobs at 390 × 480 | 0 | **1** |
| Task title size | 13 px | **14 px** |
| Search and filter survive reload | No | **Yes** |

Phone detail has a usable Back action. Returning restores the selected task, focus, and scroll. An independent reviewer reproduced the public runner at all six viewport sizes. [Case, screenshots, source snapshots, patch, and reproduction](docs/cases/codex-fleet.md).

## Try three working examples

[![Interactive before and after: twice as many visible conversations](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)

Same 1440 × 900 viewport, original sample data, available features, and main reading sizes within each pair:

| Task | Before | After |
|---|---:|---:|
| [Inbox](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after): complete conversations | 4 | **8** |
| Inbox: workspace height | 616.61 px | **838 px (+35.9%)** |
| [Editor](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after): text area height | 471.61 px | **662.81 px (+40.5%)** |
| [Analytics](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after): complete table rows | 0 | **5** |

Search, reply, archive, undo, edit, save, reload, change ranges, and export CSV. Analytics uses 13 px data text on desktop and phone. [Measurements and browser checks](docs/results.md).

[![Three interactive comparisons](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

## One workflow, relevant design knowledge

The core starts with the person, task, saved outcome, device, and behavior to preserve. It chooses a strategy for operation, reading, creation, monitoring, discovery, or glanceable use, then loads the references relevant to that decision.

| Design decision | Included guidance |
|---|---|
| Character and hierarchy | Composition, typography, CJK text, spacing, visual direction |
| Consistency | Semantic color, design tokens, states, components, dark mode |
| Interaction | Keyboard, touch, motion, selection, drafts, persistence, undo |
| Information | Charts, units, missing data, export scope, diagram structure |
| Platform | Web, desktop, iOS, Android, Wear OS |
| Acceptance | Accessibility, rendered audit, matched measurements, fresh review |

**Observe → decide → implement → replay → inspect → compare.**

Keep the product's successful conventions. Improve a local flow with a local change; give a new product a coherent visual direction. The core explicitly protects ongoing work and running services.

## Evaluate the delivered interface

[Productive UI Arena](https://susuky.github.io/productive-ui/arena/) publishes the task, source, model label, budget, checks, failures, and matching screenshots.

The first pilot includes fresh-agent runs for **no skill**, **Productive UI**, and **Impeccable** under the same task and requested time budget. Original candidate files remain unchanged after evaluation. A feedback iteration is labeled separately. Read all attempts in the report.

The [evaluation standard](docs/evaluation-standard.md) defines task gates, evidence, evaluator adjudication, and comparison conditions. Blind review opens for comparable runs that pass the task checks; task clarity and visual craft receive separate votes. The [arm registry](arena/competitors.json) includes all nine comparison projects and their setup requirements.

```bash
node scripts/arena-evaluate.mjs \
  --candidate PATH --id my-run --arm productive-ui \
  --metadata run.json --publish --publish-source
```

[Protocol](arena/protocol.md) · [Task prompt](arena/tasks/queue/TASK.md) · [Run metadata example](arena/run.example.json) · [Contribute an evaluation](CONTRIBUTING.md#contribute-an-evaluation)

## Measure and audit your own UI

Use the functions in an existing browser test. Point them at the actual working region.

```js
import { measureWorkspace } from './skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

The meter reports clipped workspace geometry and complete rows. The audit checks supported text paint, including form values, placeholders, selected options, and SVG labels; it reports contrast, text size, names, target sizes, overflow, and paint requiring manual review. Replay the actual task and inspect the saved result. [Recipes](skills/productive-ui/references/accessibility.md#browser-audit-recipe).

## Reproduce and contribute

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
```

[![Browser checks](https://github.com/susuky/productive-ui/actions/workflows/check.yml/badge.svg)](https://github.com/susuky/productive-ui/actions/workflows/check.yml)

[Share a case](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [Report a bug](https://github.com/susuky/productive-ui/issues/new?template=bug.yml) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

[Core skill](skills/productive-ui/SKILL.md) · [Sources and influences](docs/sources.md) · [MIT](LICENSE)
