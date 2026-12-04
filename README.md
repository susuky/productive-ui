# Productive UI

**Tell it what you want to make. Let it design the details.** An Agent Skill for visual direction, complete UX, frontend implementation, and browser verification—from a first idea to the next refinement.

[**Live demo**](https://susuky.github.io/productive-ui/) · [**Real product comparisons**](https://susuky.github.io/productive-ui/cases/) · [**Arena**](https://susuky.github.io/productive-ui/arena/) · [Usage guide](docs/guide.md) · [繁體中文](README.zh-TW.md)

## Install

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Use with Codex, Claude Code, Cursor, or another Agent Skills-compatible agent. The installed directory contains the core, 17 focused references, and two dependency-free browser functions. [Manual installation](docs/guide.md#manual-installation) · [Release](https://github.com/susuky/productive-ui/releases/latest)

No design vocabulary required. Start with what someone should be able to do:

```text
Use $productive-ui to build my bookshop website so readers can discover books and keep a reading list.
```

## One skill, three starting points

| Your starting point | What the agent does |
|---|---|
| **An idea** | Chooses a visual direction, builds the main journey, and makes the details work together |
| **An existing app** | Uses the product, finds the consequential friction, and improves the flow while keeping useful conventions |
| **An already excellent product** | Investigates repeated work, adjacent states, comparison, and continuity; implements a worthwhile next refinement |

You describe the goal. The skill guides composition, typography, color, interaction, implementation, and verification. [Three prompts you can use immediately](docs/guide.md#start-with-one-sentence).


## From a brief to a working product

[![Margin bookshop: original covers, editorial browsing, and a personal reading list](docs/assets/margin-desktop.jpg)](https://susuky.github.io/productive-ui/studies/margin/)

**[Open Margin →](https://susuky.github.io/productive-ui/studies/margin/)** A fresh agent received a plain-language bookshop brief and six fictional books. It chose the composition, created the covers, and implemented browsing, category and author search, details, and a persistent reading list. Both published versions pass **17 independent browser checks**, including keyboard, failed-write recovery, offline reload, and a 320 px phone.

A second fresh agent kept the visual direction and refined the returning-reader journey: the same three-book review now takes **4 actions instead of 8** on desktop and phone.

The [first build](https://susuky.github.io/productive-ui/studies/margin/initial/), [full brief and refinement notes](docs/studies/margin/README.md), and [browser checks](docs/studies/checks.json) are published together.

The v0.5 [release-queue run](docs/arena/runs/queue-productive-ui-v05-1.json) completed **11/11 independent task checks**. At matched initial states, complete records increased **5 → 8** on desktop and **2 → 5** on a short phone, with release titles increasing from 14 to 15 px. [Generation and measurement notes](docs/arena/notes/queue-productive-ui-v05-1.md).

## Refine an established external product

[Squoosh study](docs/studies/squoosh/README.md): a direct refinement of the upstream Google Chrome Labs image-compression app. Full-image framing on a phone takes **5 → 1 actions**, or **6 → 1** on a short phone, along the tested visible zoom-control route. Centered comparison stays at 50% across resizing, and all three matched JPEG downloads are byte-for-byte identical. The original visual language remains intact.

[Actual patch, screenshots and repeatable browser test](docs/studies/squoosh/README.md). The [quality-frontier guidance](skills/productive-ui/references/quality-frontier.md) integrates the same approach into the installed skill.

## Six existing apps, refined

[![Training Atlas: selected-day health trend with a persistent marker and matching detail links](docs/cases/products/atlas/after-desktop.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&view=desktop&mode=compare)

The cases start from apps already in use. Keep their successful visual direction, improve a daily task, then review the rendered result and replay saving, navigation, and return.

| Product | Task | Observed change |
|---|---|---|
| [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) | Select a day and open its record | Selection, summary, detail destination, and return agree on the date |
| [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) | Edit a database record on a phone | Recognizable editable fields, one-row completion controls, retained list position |
| [Markword](https://susuky.github.io/productive-ui/cases/?case=markword) | Find a document and continue writing | 14 px titles, more room for names, 5 → 7 complete phone entries |
| [Course Hub](https://susuky.github.io/productive-ui/cases/?case=coursehub) | Find a course and open a lesson | Clearer action hierarchy and working lesson assets from the actual host |
| [System Design](https://susuky.github.io/productive-ui/cases/?case=system-design) | Read, operate a diagram, and resume | Readable controls, one playback row, earlier access to the lesson |
| [DSA](https://susuky.github.io/productive-ui/cases/?case=dsa) | Read, bookmark, and continue | Readable navigation and preserved notes, bookmarks, and offline state |

**[Compare the actual screens →](https://susuky.github.io/productive-ui/cases/)** Choose the product, viewport, and Before / Compare / After. Every pair uses matched content and conditions. Case reports include revisions, source changes, browser observations, and issues caught during iteration.

The earlier [Codex Fleet case](docs/cases/codex-fleet.md) retains its measurements and the owner's rejection of its visual finish. Visual review now has an explicit acceptance decision in the [evaluation standard](docs/evaluation-standard.md).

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
| Character and hierarchy | Content-led art direction, composition studies, type specimens, CJK, spacing |
| Consistency | Semantic color, project design context, tokens, states, components, dark mode |
| Engineering and refinement | State ownership, async work, rendering cost, mature-product improvements |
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

Inside this repository, use the functions in an existing browser test. For an installed skill, use its directory as the import path. Point them at the actual working region.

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
