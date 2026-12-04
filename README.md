# Productive UI

**Tell it what you want to make. Let it design the details.** An Agent Skill for visual direction, complete UX, frontend implementation, and browser verification—from a first idea to the next refinement.

[**Live demo**](https://susuky.github.io/productive-ui/) · [**Real product comparisons**](https://susuky.github.io/productive-ui/cases/) · [**Arena**](https://susuky.github.io/productive-ui/arena/) · [Usage guide](docs/guide.md) · [繁體中文](README.zh-TW.md)

[![Productive UI: distinctive products, complete workflows](docs/assets/showcase.jpg)](https://susuky.github.io/productive-ui/)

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

**[Open Margin →](https://susuky.github.io/productive-ui/studies/margin/)** An editorial bookshop with original illustrated covers, a personal reading list, and a complete returning-reader journey.

The study began with a fresh agent, a plain-language brief, and six fictional books. The current v0.7 iteration sharpens the art direction with expressive reading typography, a single featured recommendation, richer covers, and consistent detail states. The phone presents the catalogue sooner, saved lists show relevant categories, and Continue review returns to the last inspected book.

The original two-version suite passes **17 checks**. The new release also exercises **10 journey groups and 9 rendered audits**: search, list persistence, previous/next review, endpoint focus, remove/Undo, reload, short-phone controls, failed storage and retry, and direct-file offline use. [Current design and evidence](docs/studies/margin/v07/notes.md) · [First build and original brief](docs/studies/margin/README.md).

**[Try the release queue →](https://susuky.github.io/productive-ui/arena/candidates/queue-productive-ui-v07-1/)** The new release ledger pairs the list with an ink-colored review pane. It passes **11/11 original evaluator checks** and **17 development scenarios**. The same short phone shows **6 complete records instead of v0.5's 5**, with 15 px titles; desktop keeps all eight. [Current iteration](docs/arena/notes/queue-v07-development.md) · [Original evaluator result](docs/arena/runs/queue-productive-ui-v07-1.json).

## A fresh installed-skill trial

**[Open Afterimage →](https://susuky.github.io/productive-ui/studies/festival/)** A new agent received the installed v0.7 skill and one ordinary-language request: build a one-day design film festival where visitors can browse six screenings, make a personal plan and notice overlaps.

The agent chose the visual direction and created the fictional programme and original poster artworks. The working product includes film details, a saved day, exact overlap periods, one-action conflict resolution, remove/Undo and truthful storage recovery. Desktop, phone and320 px journeys were exercised before independent review. [Exact brief, initial output and intervention history](docs/studies/festival/experiment.md) · [Independent review](docs/reviews/v07/festival-review.md).

[![Afterimage: a complete festival programme built from one ordinary-language brief](docs/studies/festival/evidence/final-1440.jpg)](https://susuky.github.io/productive-ui/studies/festival/)

## Refine an established external product

**[See the Squoosh refinement →](https://susuky.github.io/productive-ui/studies/squoosh/)** A mature image tool, improved again. The v0.7 study makes Fit a 44 px phone target, gives it immediate feedback, reveals more of the photograph around a lighter comparison handle, and fixes the large-photo transform that placed the image outside phone viewports.

The complete photograph now fits at 320 px. Mobile settings have native disclosure buttons and a keyboard path through visible controls. **12 application/fixture/viewport cases** and real MozJPEG/WebP downloads verify the final build. [Current source, matched captures and replay](docs/studies/squoosh/v07/README.md) · [Original 5→1 framing study](docs/studies/squoosh/README.md).

## Six existing apps, refined

[![Training Atlas: selected-day health trend with a persistent marker and matching detail links](docs/cases/products/atlas/v07/after-desktop.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&view=desktop&mode=compare)

The cases start from apps already in use. Keep their successful visual direction, improve a daily task, then review the rendered result and replay saving, navigation, and return.

| Product | Task | Observed change |
|---|---|---|
| [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) | Select a day and open its record | A navy reading instrument; phone curve starts at 325 px instead of 443 px, with the correct selected-night record |
| [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) | Edit a database record on a phone | Phone workspace starts at 116 px instead of 152 px; records, Tools and return retain their context |
| [Markword](https://susuky.github.io/productive-ui/cases/?case=markword) | Find a document and continue writing | Writing starts at 56 px instead of 108 px on phone; Save, Export and the short-screen document library remain reachable |
| [Course Hub](https://susuky.github.io/productive-ui/cases/?case=coursehub) | Find a course and open a lesson | Complete saved lesson and direct resume; inline catalogue tools expose the first 320 px course 64 px earlier |
| [System Design](https://susuky.github.io/productive-ui/cases/?case=system-design) | Read, operate a diagram, and resume | A single 60 px phone toolbar; complete diagram narrative and in-flow next unit |
| [DSA](https://susuky.github.io/productive-ui/cases/?case=dsa) | Read, bookmark, and continue | Reasoning, practice, notes and the full next-unit title form one continuous reading flow |

**[Compare the actual screens →](https://susuky.github.io/productive-ui/cases/)** Choose the product, viewport, and Before / Compare / After. Every pair uses matched content and conditions. Case reports include revisions, source changes, browser observations, and issues caught during iteration.

The earlier [Codex Fleet case](docs/cases/codex-fleet.md) retains its measurements and the owner's rejection of its visual finish. Visual review now has an explicit acceptance decision in the [evaluation standard](docs/evaluation-standard.md).

## Try three working examples

[![Interactive before and after: twice as many visible conversations](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)

Same 1440 × 900 viewport, original sample data, available features, selection, and initial scroll. The improved layout also strengthens the reading typography:

| Task | Before | After |
|---|---:|---:|
| [Inbox](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1): complete conversations | 4 | **8** |
| Inbox: workspace height | 616.61 px | **840 px (+36.2%)** |
| [Editor](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after&embed=1): text area height | 459.61 px | **622 px (+35.3%)** |
| [Analytics](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after&embed=1): complete table rows | 0 | **4** |

Search, reply, archive, undo, edit, preview Markdown, save, reload, change ranges, and export CSV. Improved message text is 15 px and editor text is 17 px; analytics data remains 13 px on desktop and phone. [Measurements and browser checks](docs/results.md).

[![Three interactive comparisons](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

## Why make it your default

Delegate one outcome and let the agent choose the design and complete the real workflow. The public cases connect visual craft with saved work, return paths, and continued refinement. [How to compare the nine alternatives](docs/adoption.md) · [Independent release reviews](docs/reviews/v07/README.md) · [Design review rubric](docs/design-quality-rubric.md) · [Verified installation](docs/installation-check.json).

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
