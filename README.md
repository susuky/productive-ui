# Productive UI

**An open-source UI/UX skill and autonomous design engineer for coding agents.** Describe what people should be able to do. Let the agent choose the visual direction, build the experience, use it, and make the next improvement.

[**Live examples**](https://susuky.github.io/productive-ui/) · [**Product comparisons**](https://susuky.github.io/productive-ui/cases/) · [**Arena**](https://susuky.github.io/productive-ui/arena/) · [Usage guide](docs/guide.md) · [繁體中文](README.zh-TW.md)

[![Productive UI: original art direction and working products](docs/assets/showcase.jpg)](https://susuky.github.io/productive-ui/)

## Install

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

Use with Codex, Claude Code, Cursor, or another Agent Skills-compatible agent. The lightweight installation branch took 3.431 seconds in the recorded fresh-target run, compared with 73.443 and 41.366 seconds for the full evidence repository. [Actual install records](docs/reviews/v08/release-checks/install-lightweight/README.md). The installed package contains a focused core, 17 references loaded as needed, two dependency-free browser functions, and the agent configuration. [Manual installation](docs/guide.md#manual-installation).

Start with an ordinary product request:

~~~text
Use $productive-ui to build my bookshop website.
Help readers discover books and keep a reading list.
I have no design background; choose how it should look and work.
~~~

## First impressions that lead somewhere

**[Margin](https://susuky.github.io/productive-ui/studies/margin/)** combines original book-cover illustrations, warm paper and peach, expressive reading typography, and a complete discovery-to-reading-list journey. **[Afterimage](https://susuky.github.io/productive-ui/studies/festival/)** uses original posters, an oversized festival identity, and an actual saved day with overlap resolution. **[Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after&embed=1)** gives an everyday workspace a quiet, deliberate hierarchy.

The [showcase refinement](docs/reviews/v08/showcase/refinement-3/README.md) exposes phone book titles and film actions earlier, puts filtered results directly below their controls, and preserves actual saved-list and overlap/Undo flows across 15 matched cases. Rendered alternatives and earlier source remain available. [The next Afterimage repair](docs/reviews/v08/showcase/refinement-4/README.md) keeps the selected venue through My day, reload, film detail and browser Back at all three tested sizes.

The [homepage follow-up](docs/reviews/v08/showcase/refinement-5/README.md) links current products and removes repeated promotional blocks. At 390 px the page becomes 1,215 px shorter, and the Squoosh image begins 63 px into its section instead of 560 px. The next [return/phone refinement](docs/reviews/v08/showcase/refinement-6/README.md) keeps the selected work across reload and browser Back, presents a readable phone inbox, and gives the lower heading its full width.

## Build it. Then make it better.

**[Use MEND, the repair café planner →](https://susuky.github.io/productive-ui/studies/repair-cafe/ninth/)**

The [ninth refinement](docs/studies/repair-cafe/ninth/README.md) removes the observed magnified-header collision and gives a long-title phone editor 399.20 px of scrolling space instead of 226.42 px. Its title-row action alternative was rejected after increasing session height. Eight matched groups and five focused operational groups pass.

The [eighth refinement](docs/studies/repair-cafe/eighth/README.md) keeps MEND and its lasting save status in the phone header, enlarges secondary schedule type, and fits all four volunteer choices at 390 × 400. Eight matched groups and five focused failure/retry, keyboard and actual-export groups pass. The independent 90/100 verdict remains attached to the seventh version it evaluated.

The [seventh refinement](docs/studies/repair-cafe/seventh/README.md) places the suggested time beside Starts, makes the full handover note editable, and brings the phone schedule up 26 px. The same suggested reschedule takes 3 activations instead of 4. Eight matched version/viewport groups, 20 operational groups and 12 rendered audits pass. This direct refinement records the root builder’s existing feedback context and retains the earlier ordinary-generation record.

<details>
<summary>Five ordinary generations and later refinements</summary>

Five fresh builder contexts received ordinary requests, with each follow-up preserving the work already entered. The builder chose the visual direction and the next intervention. The fifth ordinary request was:

> Keep improving this app for the next repair café. I will mainly use my phone while helping at the event. Keep everything I have already entered, and make it feel exceptional.

| Generation | Actual time | Implemented result |
|---|---:|---|
| Initial | 657.446 s | Six sessions, four volunteers, saved assignments, overlap detection and exports. |
| Evolved | 602.421 s | Nearest shared free interval preserves duration; overlap correction takes 4 → 3 control operations. |
| Continued | 1,279.952 s | Read handover notes directly in the schedule; narrow session titles gain room. |
| Fourth | 1,528.688 s | Compact dated entry, focused handover editing and retained drafts; the first session moves from y282.09 → y181.69 at 390 × 844. |
| Fifth | 827.905 s | Paired overlap decisions show both sessions and resulting crews, preserve times and expose Undo after saving. |

The evolved editor eliminates 122 px of overflow at 390 × 664. The continued run retains its 68 assertions and density tradeoffs. The fourth run passes 21 operational groups and three file-delivery checks, including actual CSV/HTML, storage retry, Undo/reload and short-phone operation. Every original output, failed probe, exact input and elapsed time remains public. [Experiment and first three generations](docs/studies/repair-cafe/experiment.md) · [Fourth ordinary brief](docs/studies/repair-cafe/iteration-4/TASK.md) · [Fourth decisions and matched evidence](docs/studies/repair-cafe/fourth/DECISIONS.md) · [Final replay](docs/studies/repair-cafe/fourth/verification.json).

The independent [fifth-versus-fourth review](docs/reviews/v08/mend-fifth-cold/first-verdict.md) prefers the fifth and scores it 89/100 versus 86/100. The paired decision improves context; both complete action loops still take three activations. [Fifth input and evidence](docs/studies/repair-cafe/fifth/README.md).

A separate [sixth, feedback-informed continuation](docs/studies/repair-cafe/sixth/README.md), **1,094.191 seconds**, puts all four volunteer choices within reach on the two short phone views, handles incomplete times beside the field, and completes an explicit overlap decision in **3 actions instead of 4**. Its 20 operational groups and 12 rendered audits cover storage failure/retry, retained history, actual exports, offline reopening and keyboard return. The five ordinary generations and this feedback-informed run retain their own inputs. A second [fresh blind review](docs/reviews/v08/mend-sixth-cold/README.md) prefers the sixth, 84 versus fifth 78 within that reviewer’s scale, with both actual exports and exact note/Undo recovery completed.

</details>

## Improve the apps you already use

[![Training Atlas: current workout and daily context](docs/cases/products/atlas/v08/iteration-11/after/overview-normal-1440x900.png)](https://susuky.github.io/productive-ui/cases/?case=atlas&mode=after)

**Training Atlas** keeps the active workout and recovery readings together. The latest HRV refinement explains the period marks and folds the applied date form back into the chart: at 390 × 640, visible plot height improves from 0 to 180 px after source return and reload. All nine affected flows and four matched context checks pass. [HRV comparison](docs/cases/products/atlas/v08/iteration-12/README.md) · [Current metric selection and layout controls](docs/cases/products/atlas/v08/iteration-13/README.md) · [Complete version history](docs/cases/products/atlas/v08/README.md).

**Kanso** renders structured relationship evidence faithfully and keeps drawing tools inside the canvas from opening. Empty progress metadata uses the existing property entry; the featured title opens visibly and research actions lead the same More menu. All 23 browser observations and seven graph tests pass, preserving card geometry, deliberate zoom/pan and source-return edits. The normal production deployment retains its original data. [Current matched evidence and workflows](docs/cases/products/kanso/v08/iteration-11/README.md) · [Complete version history](docs/cases/products/kanso/v08/README.md).

The comparison viewer includes the preserved earlier iterations and their subsequent repairs. Each independent score names the version actually inspected. [Training Atlas](https://susuky.github.io/productive-ui/cases/?case=atlas) · [Kanso](https://susuky.github.io/productive-ui/cases/?case=kanso) · [Cold review and version mapping](docs/reviews/v08/README.md).

The same collection includes **Markword, Course Hub, System Design and DSA**: document discovery and writing, lesson resume, interactive diagrams, and a continuous reading/practice flow. [Explore all six products](https://susuky.github.io/productive-ui/cases/).

## Find the next gain in an excellent tool

**[Squoosh: see the whole photograph, then inspect the detail →](https://susuky.github.io/productive-ui/studies/squoosh/)**

The [sixth Squoosh refinement](docs/studies/squoosh/v08/iteration-6/README.md) reduces the phone toolbar from 102 to 54 px, adds visible sample names, restores output-size hierarchy and uses a steady download control. Short settings grow from 98 to 158 px; fourteen actual groups, six clean audited states and decoded JPEG/WebP downloads pass.

<details>
<summary>Earlier Squoosh refinements and preserved comparisons</summary>

The fifth [short-height refinement](docs/studies/squoosh/v08/iteration-5/README.md) keeps Width and Height visible above the output rows at 390 × 400 and 320 × 360. Fourteen grouped checks pass, including real resized JPEG downloads and preserved manual zoom/pan.

The fourth feedback-led refinement opens new images already fitted, then preserves deliberate zoom and pan as settings or viewport change. Opening Edit leaves a 152 px photograph at 390 × 640 instead of 104 px; the desktop output panel shrinks from 432.27 to 287.44 px. All 38 grouped interactions pass, with eleven real JPEG/WebP downloads decoded. [Version-four source, matched images and operations](docs/studies/squoosh/v08/iteration-4/README.md).

**[Squoosh: Fit once. Keep it in view. →](https://susuky.github.io/productive-ui/studies/squoosh/)**

A further refinement follows the fitted photograph through a desktop-to-phone resize. The previous build retained an 816 px image in a 390 px viewport, with its left edge at −213 px. The new selected Fit mode recomputes the framing: **366 px wide, left edge 12 px, zero corrective Fit actions**. Manual zoom remains manual and the phone toolbar stays 102 px high.

The actual upstream app, two image fixtures, three viewports, and real MozJPEG/WebP downloads were replayed in **12 application/fixture/viewport cases**. [Source patch, matched images, observations and clean-checkout recipe](docs/studies/squoosh/v08/README.md).

The next [phone settings refinement](docs/studies/squoosh/v08/iteration-2/README.md) preserves a visible image band while settings are expanded: 59.19 → 200.56 px at 390 × 640 and 0 → 128 px at 320 px. The [accessibility finish](docs/studies/squoosh/v08/iteration-2/accessibility-finish/README.md) names controls and improves painted contrast. [Iteration 3](docs/studies/squoosh/v08/iteration-3/README.md) names the main upload action and brings phone samples from y636.98 to y424.78; keyboard opens the native chooser, and the actual quality-55 JPEG remains 544,853 bytes at 3872 × 2592.

</details>

## Why make it your default

Give one outcome to one design-engineering workflow. The agent chooses the relevant disciplines, tests two meaningful compositions when the direction needs exploration, implements the actual journey, and follows it into editing, saved work, return and failure states. A later request asks it to find and implement the next useful improvement.

The switching evidence is the work: an original visual identity, fewer routine design decisions for you, a complete saved result, and a coherent next iteration. [Comparison with the nine projects](docs/adoption.md) · [Design rubric](docs/design-quality-rubric.md) · [Independent reviews](docs/reviews/v08/README.md).

## Compare every attempt

[Productive UI Arena](https://susuky.github.io/productive-ui/arena/) publishes the same eight-record task across **11 arms: no skill, Productive UI and all nine requested alternatives**. Three registered attempts per arm produce **30 rendered outputs and three Stitch dependency-unavailable outcomes**. All 33 original attempts remain published.

Fresh builders receive their assigned skill and ordinary task with the same model, tools, starting data and requested 360-second target. That target was not a hard execution cutoff; actual duration is retained. The common queue-v1.4.5 evaluator checks eleven user outcomes. Productive UI's three original outputs each pass **11/11**. [Complete all-arm matrix](docs/adoption.md#observed-original-batch) · [Exact protocol and corrections](docs/arena/v08/protocol.md) · [Pinned upstream inputs](docs/arena/v08/upstreams.json).

Later work is separately registered: three visual-direction generations, one 287.773-second task-facts generation, and one **905.115975-second ordinary continuation** of that product. All pass the eleven task outcomes. The continuation advances to the next matching blocked release in **1 action instead of 2**, moves the phone owner input from y365.84 to y273.80 and retains drafts through navigation/reload. [Inputs, actual effort and matched result](docs/arena/v08/feedback/queue-evolution/README.md). The next [visual/task continuation](docs/arena/v08/feedback/visual-task-convergence/README.md) adds note-phrase search and makes three blocked descriptions visible, while retaining 11/11 task outcomes. Its 1,246.024-second elapsed record includes the connector wait interval; its anonymous preference judgment is recorded separately.

Independent image preference remains visible. The original Productive UI candidate ranks fifth; visual-direction repetition 3 later ranks second; visual/task continuation 1 ranks **first for both visual craft and task clarity among thirteen anonymous candidates** and scores **90/100** after actual operation. Its extra 1,246.024 seconds remain explicit. Four completed broad cold reviews answer **No / No / Yes** to sole-default adoption, reliable world-class ordinary-brief results, and consequential autonomous improvement. Review 4 remains partial. [Complete votes, exact versions and 140 latest criterion records](docs/reviews/v08/README.md).

The next [Queue, Margin and Afterimage refinement](docs/reviews/v08/showcase/refinement-7/comparison.html) responds to the observed enlargement and sparse-state costs. At 390 px with doubled text, Queue Save moves from below the screen to y567.75, Margin stays within the viewport, and Afterimage’s footer drops from 281 to 86 px. All 38 matched workflow checks and 26 carry-forward/narrow-view checks complete; the new queue retains 11/11 on the original evaluator.

The [latest adoption review](docs/reviews/v08/skill-adoption-cold-9/final-review.md) chooses Productive UI as the default for the web workflows it operated. It retains platform/integration specialists and accepts the historical ordinary continuation’s autonomous improvement and preserved work. The subsequent [current-input study](docs/studies/current-input/README.md) delivers [coffee notes, a release queue and a MEND continuation](https://susuky.github.io/productive-ui/studies/current-input/) from three ordinary requests. Actual elapsed times are 1,597.510, 1,520.456 and 953.936 seconds; the new queue also passes the unchanged shared evaluator, 11/11.

The latest fresh review scores the broader operated scope at **Atlas iteration 11, 82/100; Kanso iteration 10, 78/100**, choosing both for daily use. Its concrete HRV and research-workspace findings drive subsequent repairs. [Frozen judgments and criterion evidence](docs/reviews/v08/daily-products-cold-8/score-ledger.md). The earlier training/recovery review remains **Atlas 10: 94/100; Kanso 9: 86/100**, with its exact scope retained in [review 7](docs/reviews/v08/daily-products-cold-7/criterion-ledger.md).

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

## Discoverability and reproducible search evidence

The public site includes dedicated [About](https://susuky.github.io/productive-ui/about/), [Install](https://susuky.github.io/productive-ui/install/), [Evidence](https://susuky.github.io/productive-ui/evidence/) and [Compare](https://susuky.github.io/productive-ui/compare/) pages, explicit canonical metadata, structured source identity and a sitemap. [Observed public responses and search results](docs/discoverability/README.md).

The separate **[AI Discoverability skill](https://github.com/susuky/ai-discoverability)** turns that work into a reusable source/HTTP/search observation workflow. Its public installation completed in 3.151 seconds; fixture checks and an independent novice task retain actual before/after output. The last completed Google brand and category measurements show no owned result among the eight inspected organic results. A subsequent fixed-query attempt requested reCAPTCHA and records no new rank. [Latest observed state](docs/discoverability/published/google-followup-challenge.json).
