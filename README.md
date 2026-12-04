# Productive UI

**An open-source UI/UX skill and autonomous design engineer for coding agents.** Describe what people should be able to do. Let the agent choose the visual direction, build the experience, use it, and make the next improvement.

[**Live examples**](https://susuky.github.io/productive-ui/) · [**Product comparisons**](https://susuky.github.io/productive-ui/cases/) · [**Arena**](https://susuky.github.io/productive-ui/arena/) · [Usage guide](docs/guide.md) · [繁體中文](README.zh-TW.md)

[![Productive UI: original art direction and working products](docs/assets/showcase.jpg)](https://susuky.github.io/productive-ui/)

## Install

~~~bash
npx skills add susuky/productive-ui --skill productive-ui
~~~

Use with Codex, Claude Code, Cursor, or another Agent Skills-compatible agent. The installed package contains a focused core, 17 references loaded as needed, two dependency-free browser functions, and the agent configuration. [Manual installation](docs/guide.md#manual-installation).

Start with an ordinary product request:

~~~text
Use $productive-ui to build my bookshop website.
Help readers discover books and keep a reading list.
I have no design background; choose how it should look and work.
~~~

## First impressions that lead somewhere

**[Margin](https://susuky.github.io/productive-ui/studies/margin/)** combines original book-cover illustrations, warm paper and peach, expressive reading typography, and a complete discovery-to-reading-list journey. **[Afterimage](https://susuky.github.io/productive-ui/studies/festival/)** uses original posters, an oversized festival identity, and an actual saved day with overlap resolution. **[Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1)** gives an everyday workspace a quiet, deliberate hierarchy.

The latest [showcase refinement](docs/reviews/v08/showcase/refinement-3/README.md) exposes phone book titles and film actions earlier, puts filtered results directly below their controls, and preserves actual saved-list and overlap/Undo flows across 15 matched cases. Rendered alternatives and earlier source remain available. [The next Afterimage repair](docs/reviews/v08/showcase/refinement-4/README.md) keeps the selected venue through My day, reload, film detail and browser Back at all three tested sizes.

## Build it. Then make it better.

**[Use MEND, the repair café planner →](https://susuky.github.io/productive-ui/studies/repair-cafe/fourth/)**

Four fresh builder contexts received ordinary requests, with each follow-up preserving the work already entered. The builder chose the visual direction and the next intervention. The latest request was:

> Keep improving this app for the next repair café. I will mainly use my phone while helping at the event. Keep everything I have already entered, and make it feel exceptional.

| Generation | Actual time | Implemented result |
|---|---:|---|
| Initial | 657.446 s | Six sessions, four volunteers, saved assignments, overlap detection and exports. |
| Evolved | 602.421 s | Nearest shared free interval preserves duration; overlap correction takes 4 → 3 control operations. |
| Continued | 1,279.952 s | Read handover notes directly in the schedule; narrow session titles gain room. |
| Fourth | 1,528.688 s | Compact dated entry, focused handover editing and retained drafts; the first session moves from y282.09 → y181.69 at 390 × 844. |

The evolved editor eliminates 122 px of overflow at 390 × 664. The continued run retains its 68 assertions and density tradeoffs. The fourth run passes 21 operational groups and three file-delivery checks, including actual CSV/HTML, storage retry, Undo/reload and short-phone operation. Every original output, failed probe, exact input and elapsed time remains public. [Experiment and first three generations](docs/studies/repair-cafe/experiment.md) · [Fourth ordinary brief](docs/studies/repair-cafe/iteration-4/TASK.md) · [Fourth decisions and matched evidence](docs/studies/repair-cafe/fourth/DECISIONS.md) · [Final replay](docs/studies/repair-cafe/fourth/verification.json).

## Improve the apps you already use

[![Training Atlas iteration 7: workout and daily context](docs/cases/products/atlas/v08/iteration-7/after-1440.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&mode=after)

**Training Atlas** puts the current workout and next set first, with a pale workout surface, quiet health context and a time-aligned sleep ribbon. The Continue button ends at y301.67 instead of y343.27 on both phone sizes. Iteration 8 also preserves an explicit Record action through an immediate reload: the same three scenarios improve from 1/3 to 3/3, with exact server values retained. [Atlas versions, measurements and actual journeys](docs/cases/products/atlas/v08/README.md).

**Kanso** gives real notes a deliberate entry and preserves writing, search and return context. Iteration 8 frees 279 px of desktop canvas width, strengthens source-card typography and restores framing when the source is open during a viewport resize. Its daily replay improves from 24/35 to 35/35; existing cards, caret and graph behavior remain verified. [Kanso versions, before/after and actual journeys](docs/cases/products/kanso/v08/README.md).

The comparison viewer includes the preserved earlier iterations and their subsequent repairs. Each independent score names the version actually inspected. [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) · [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) · [Cold review and version mapping](docs/reviews/v08/README.md).

The same collection includes **Markword, Course Hub, System Design and DSA**: document discovery and writing, lesson resume, interactive diagrams, and a continuous reading/practice flow. [Explore all six products](https://susuky.github.io/productive-ui/cases/).

## Find the next gain in an excellent tool

**[Squoosh: Fit once. Keep it in view. →](https://susuky.github.io/productive-ui/studies/squoosh/)**

A further refinement follows the fitted photograph through a desktop-to-phone resize. The previous build retained an 816 px image in a 390 px viewport, with its left edge at −213 px. The new selected Fit mode recomputes the framing: **366 px wide, left edge 12 px, zero corrective Fit actions**. Manual zoom remains manual and the phone toolbar stays 102 px high.

The actual upstream app, two image fixtures, three viewports, and real MozJPEG/WebP downloads were replayed in **12 application/fixture/viewport cases**. [Source patch, matched images, observations and clean-checkout recipe](docs/studies/squoosh/v08/README.md).

The next [phone settings refinement](docs/studies/squoosh/v08/iteration-2/README.md) preserves a visible image band while settings are expanded: 59.19 → 200.56 px at 390 × 640 and 0 → 128 px at 320 px. The [accessibility finish](docs/studies/squoosh/v08/iteration-2/accessibility-finish/README.md) names controls and improves painted contrast. [Iteration 3](docs/studies/squoosh/v08/iteration-3/README.md) names the main upload action and brings phone samples from y636.98 to y424.78; keyboard opens the native chooser, and the actual quality-55 JPEG remains 544,853 bytes at 3872 × 2592.

## Why make it your default

Give one outcome to one design-engineering workflow. The agent chooses the relevant disciplines, tests two meaningful compositions when the direction needs exploration, implements the actual journey, and follows it into editing, saved work, return and failure states. A later request asks it to find and implement the next useful improvement.

The switching evidence is the work: an original visual identity, fewer routine design decisions for you, a complete saved result, and a coherent next iteration. [Comparison with the nine projects](docs/adoption.md) · [Design rubric](docs/design-quality-rubric.md) · [Independent reviews](docs/reviews/v08/README.md).

## Compare every attempt

[Productive UI Arena](https://susuky.github.io/productive-ui/arena/) publishes the same eight-record task across **11 arms: no skill, Productive UI and all nine requested alternatives**. Three registered attempts per arm produce **30 rendered outputs and three Stitch dependency-unavailable outcomes**. All 33 original attempts remain published.

Fresh builders receive their assigned skill and ordinary task with the same model, tools, starting data and requested 360-second target. That target was not a hard execution cutoff; actual duration is retained. The common queue-v1.4.5 evaluator checks eleven user outcomes. Productive UI's three original outputs each pass **11/11**. [Complete all-arm matrix](docs/adoption.md#observed-original-batch) · [Exact protocol and corrections](docs/arena/v08/protocol.md) · [Pinned upstream inputs](docs/arena/v08/upstreams.json).

Later work is separately registered: three visual-direction generations, one 287.773-second task-facts generation, and one **905.115975-second ordinary continuation** of that product. All pass the eleven task outcomes. The continuation advances to the next matching blocked release in **1 action instead of 2**, moves the phone owner input from y365.84 to y273.80 and retains drafts through navigation/reload. [Inputs, actual effort and matched result](docs/arena/v08/feedback/queue-evolution/README.md). The next [visual/task continuation](docs/arena/v08/feedback/visual-task-convergence/README.md) adds note-phrase search and makes three blocked descriptions visible, while retaining 11/11 task outcomes. Its 1,246.024-second elapsed record includes the connector wait interval; its anonymous preference judgment is recorded separately.

Independent image preference remains visible. Review 1 places the original Productive UI candidate fifth; review 2 places visual-direction repetition 2 third visually and ninth for clarity; review 3 places repetition 3 second in both, while the separate task-facts candidate is tenth in both. The three completed reviewers answer **No / No / Yes** to sole-default adoption, ordinary-brief world-class quality and consequential autonomous improvement. Review 4's frozen twelve-candidate vote ranks the ordinary continuation first for task clarity and fourth visually; visual-direction repetition 3 is second in both, and Diagram Design wins visually. Review 4 retains its completed observations; it ended before the Kanso review and combined verdict. A new, fresh-context review 5 is operating the thirteen-candidate panel and latest products. [Votes, exact reviewed versions and scores](docs/reviews/v08/README.md).

## Working examples, measured

Same 1440 × 900 viewport, original data, features, selection and initial scroll:

| Task | Before | After |
|---|---:|---:|
| Inbox: complete conversations | 4 | **8** |
| Inbox: workspace height | 616.61 px | **840 px** |
| Editor: text area height | 459.61 px | **617.61 px** |
| Analytics: complete daily-result rows | 0 | **4** |

Search, reply, archive, undo, write, preview Markdown, save, reload, change range, and export CSV. Daily quantities use zero-based bars; a missing observation remains distinct from zero. [Browser checks and measurements](docs/results.md).

[![Interactive before and after](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1)

## Relevant knowledge, loaded when needed

| Decision | Guidance |
|---|---|
| Character and hierarchy | Content-led art direction, composition, type specimens, CJK, spacing |
| Consistency | Semantic color, project context, tokens, states, components, dark mode |
| Product refinement | Task discovery, repeated work, saved context, meaningful next improvements |
| Frontend engineering | State ownership, async work, rendering cost, retained user input |
| Interaction | Keyboard, touch, motion, selection, drafts, persistence, undo |
| Information | Charts, units, missing data, export scope, actual diagram relationships |
| Platform | Web, desktop, iOS, Android, Wear OS |
| Acceptance | Rendered audit, task replay, matched measurements, independent review |

## Measure and audit your own UI

Use the bundled functions inside an existing browser test. For an installed skill, use its directory as the import path.

~~~js
import { measureWorkspace } from './skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
~~~

The meter records clipped working space and complete rows. The audit records supported text contrast, input values, placeholders, SVG labels, names, target sizes and overflow. [Recipes](skills/productive-ui/references/accessibility.md#browser-audit-recipe).

## Reproduce and contribute

~~~bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
~~~

[![Browser checks](https://github.com/susuky/productive-ui/actions/workflows/check.yml/badge.svg)](https://github.com/susuky/productive-ui/actions/workflows/check.yml)

[Share a case](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [Report a bug](https://github.com/susuky/productive-ui/issues/new?template=bug.yml) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

[Core skill](skills/productive-ui/SKILL.md) · [Sources and influences](docs/sources.md) · [MIT](LICENSE)
