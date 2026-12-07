# Productive UI

**A design engineer skill that turns an ordinary request into a distinctive working interface—and keeps improving the product through use.**

For Codex, Claude Code, Cursor and other agents that support Skills.

[Explore ten working examples](https://susuky.github.io/productive-ui/work/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/) · [Independent reviews](docs/reviews/v08/README.md)

[![Ten working interfaces built and refined with Productive UI](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## Install

Use Node.js **22.20 or later** with the [Skills CLI](https://github.com/vercel-labs/skills):

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

The install branch contains the shipping skill and its license. Examples, benchmark candidates and historical reviews stay in this repository.

Then describe the product in your own words:

> Use $productive-ui to build a coffee tasting journal. I want to remember beans, flavors and recipes, find a cup worth repeating, and use it comfortably on my phone. Choose the design.

> Use $productive-ui to make this daily tool better looking and easier to use. Keep my existing data and operations.

> This product is already good. Use $productive-ui to find the next worthwhile improvement, implement it, and verify that my work survives.

The agent chooses the visual direction, implements the main journey, operates the interface, and refines the weakest consequential part. You supply the product intent; it handles the design and engineering decisions.

[Latest sealed UI observations and exact inputs](docs/reviews/v08/README.md) connect each independent judgment to the exact product operated, complete native data and subsequent improvements.

## Three ordinary requests, three working products

Three separate fresh builder contexts received the same frozen shipping input and ordinary briefs. The original inputs, alternatives, first outputs, failures and elapsed time remain available. Later review-informed refinements have separate source and measurements.

| Start with | Working result | What to try |
| --- | --- | --- |
| An idea | [回甘 coffee notes](https://susuky.github.io/productive-ui/apps/coffee-notes/) | Record a cup, find a flavor, repeat its recipe with a fresh tasting, keep a draft and export your notes. |
| An everyday tool | [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/) | Assign in place, keep unfinished work, filter records, archive/undo and download the real CSV. |
| A good product | [MEND volunteer planner](https://susuky.github.io/productive-ui/apps/mend/) | Resolve an overlap and fill the resulting staffing gap in one saved change; restore both with one Undo. |

[See the exact requests and comparisons](https://susuky.github.io/productive-ui/studies/current-input/) · [Original run records](docs/studies/current-input/README.md) · [Later measured refinements](docs/studies/current-input/refinement-5-evidence/README.md)

A technical explanation also becomes a working deliverable: [Document Reader architecture](https://susuky.github.io/productive-ui/studies/editable-diagram/) includes an editable Excalidraw file, SVG and phone preview, with actual native edit/save/reload evidence.

The refined queue passes the unchanged **11/11** shared task evaluator. At 390 px, doubled text stays within **390 px**, compared with 545 px in the first delivered output. MEND's six-session desktop view ends at **y877**, compared with y1015; unfinished session edits survive closing and reloading.


A fresh evaluator built the [SPOKE repair workspace](https://susuky.github.io/productive-ui/studies/plain-brief-repair/) from ordinary intent, then chose its next improvement. Under its fixed rubric, the same agent built and assessed the first and improved outputs at 90 and 94; parts receipt takes two visible actions instead of four, with all six complete native records and IDs retained. Its [sealed package judgment](docs/reviews/v08/ordinary-cold-36/phase2-report.md) selects this as the daily sole UI/UX skill, 90/100, and states nine separate specialist replacement judgments.

A separate fresh builder created [MANRI, a photography studio](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) from an ordinary brief: two real compositions, six licensed images, service comparison and a complete portable inquiry. Before its first handoff, it reduced the photograph-to-inquiry path from five actions to two. [Original stages, exact frozen skill and replay package](docs/reviews/v08/brand-first-40/README.md).

## More forms of working output

The [work gallery](https://susuky.github.io/productive-ui/work/) opens ten distinct products: bookshops, a photography studio, writing and team workspaces, daily training, a volunteer planner and image tools. Search or filter the gallery, then operate the product.

The same skill also handles [authored HTML/SVG diagrams](skills/productive-ui/references/editorial-diagram.md) with source-preserving geometry checks, and a [native screen plus rendered walkthrough](https://susuky.github.io/productive-ui/reviews/v08/screen-handoff-86/). The latter includes complete inputs, React Native source, an offline browser preview, actual transfer evidence and a16-second Remotion video.

[Operated Oil UI reference study](docs/reviews/v08/release-checks/integration-80/reference-study.md) records the visual and interaction decisions reused in the gallery and daily products.

## Real products, continued improvement

| Product | Current implemented gain | Inspect |
| --- | --- | --- |
| Training Atlas | Evolution120 is deployed: complete exercise discovery, notes in the existing heading, and aligned enlarged weight/reps/RPE. At320×568 with2× text,the first set’s lowest control moves from y573.33 to406.39. Complete long titles,20 native records,60 timestamps and both long notes survive fresh transfer and whole-browser/runtime offline reopening. | [Matched views, complete native operations and deployment](docs/cases/products/atlas/v08/iteration-120/README.md) |
| Kanso | Evolution113 is deployed: complete immediate typing, child orientation, direct mobile tags, full metadata and offline attachments. Four full notes, native relations, versions and PNG/CSV bytes survive fresh import and a whole-browser/runtime offline restart. Cold106’s 93 remains attached to105. | [Matched views, native operations and deployment](docs/cases/products/kanso/v08/iteration-113/README.md) |
| Squoosh | A transparent PNG opens as lossless WebP and downloads at 7,544 bytes with its complete alpha plane preserved. Explicit codec preferences take precedence. Earlier control, stale-download and recovery checks remain available. | [Compare the working states](https://susuky.github.io/productive-ui/studies/squoosh/) |
| MarkWord, System Design and DSA | Reading, diagrams and practice flows refined against their existing working products. | [Six-product catalogue: 455 paired views](https://susuky.github.io/productive-ui/cases/) |

The records include source changes, real browser actions, failed probes, downloads where relevant and the exact comparison conditions. Atlas and Kanso use fictional accounts for public evidence; their normal deployments retain the existing user data.

## How it works

1. **Use the product.** Identify the person, useful first action, completed result, device and work that must survive.
2. **Choose a visual direction.** Compare materially different compositions using the same content; establish a relevant quality reference.
3. **Build a complete journey.** Connect the actual data, controls, saved state, recovery and return paths.
4. **Inspect the rendered result.** Judge desktop, phone and active work; test text enlargement, partial completion and interrupted use.
5. **Refine from evidence.** Keep changes that improve the task and visual composition while preserving the product's strengths.

The core skill loads decision-specific chapters as needed: art direction, typography, color, layout, interaction, motion, design systems, platform conventions, charts, diagrams, accessibility, frontend engineering, refinement and evaluation. Rendered audit and workspace measurement helpers support the actual browser review.

[Read the shipping skill](skills/productive-ui/SKILL.md)

## Work on existing sources

| Task | Installed workflow and operated evidence |
| --- | --- |
| Reframe an existing diagram | [Multi-page draw.io, embedded SVG and PNG](docs/studies/source-import/README.md) → readable documents and 16:9 SVG/PNG slides; [native edit, Undo, Save and fresh reopen](docs/reviews/v08/release-checks/native-import-18/README.md). |
| Point at a running interface | [Live selection and real layout alternatives](docs/studies/live-selection/README.md) → accepted source edit and reload, retaining three records and a 1,057-character draft. |
| Check a preview in CI | [Rendered audit CLI](skills/productive-ui/references/measure.md) → JSON or SARIF, meaningful exit status and actual browser findings. |
| Check after each source edit | [Independent axe engine and automatic preview monitoring](docs/reviews/v08/independent-audit-29/README.md) → actual malformed ARIA detected, source corrected, new audit triggered automatically. |
| Review an Apple interface | [HIG and framework lookup](docs/reviews/v08/apple-guidance-29/report.md) → platform/framework-specific conditions, concrete review actions and 18 actual official-source reads. |
| Read and review native diagrams | [Official parsers and renderers](docs/reviews/v08/diagram-adapters-29/report.md) → draw.io, Excalidraw, Mermaid and PlantUML; complete original content, native relationships and measured geometry, with explicit partial coverage. |
| Apply current browser guidance | [Platform workflow](skills/productive-ui/references/platforms.md) → official guidance search/retrieval when the implementation needs it. |

Branded work can search for the actual photographic subject, inspect its source and terms, and produce local images, semantic tokens and CSS. [Real material production and crops](docs/reviews/v08/skill-evolution-125/README.md) includes two acquired photographs, desktop/phone views and an offline local-file delivery. A style change that previously erased attribution from1 to0 records now retains1/1, and both complete records remain with two photographs.

## Comparison and independent judgment

| Most recently independently operated input | Original score | Reviewer’s judgment |
| --- | ---: | --- |
| [Training Atlas120](docs/reviews/v08/atlas-cold-123/phase1.md) | 94/100 | World-class Yes |
| [Kanso113](docs/reviews/v08/kanso-cold-118/phase1.md) | 8.89/10 | Daily Yes; world-class No |
| [Stillwork46](docs/reviews/v08/ordinary-cold-129/phase1.md) | 98/100 | Daily and world-class Yes |
| [頁邊 bookshop9](docs/reviews/v08/ordinary-cold-129/phase1.md) | 94/100 | Daily Yes; world-class No |
| [MANRI12](docs/reviews/v08/ordinary-cold-129/phase1.md) | 98/100 | Daily and world-class Yes |

Each fresh reviewer freezes its rubric, operates the complete interface with its own data, and seals the UI judgment before reading the Skill or competitors. Scores retain their original scales and exact operated versions. Cold123 operates actual Atlas120 at94/100; cold118 operates actual Kanso113 at8.89/10. Both retain full long-form content, native data and offline-first navigation after closing the entire browser, with every deduction recorded. [Ordinary129](docs/reviews/v08/ordinary-cold-129/phase1.md) authors its own complete workload and seals98/94/98, with15/15 for all three first views. Stillwork and MANRI pass its world-class gate; bookshop misses it because enlarged pickup dates overlap reader names. All four deductions and the complete native replay remain available in [integration130](docs/reviews/v08/release-checks/integration-130/README.md).

The latest [Atlas115 package review](docs/reviews/v08/atlas-cold-115/phase2.md) answers **No / Yes / Conditional** to uninstalling all nine specialists, autonomous product evolution, and novice world-class output. It adopts Productive UI as its sole active design instruction for operational web products. Its independently authored Repair Bench preserves11 complete native records and22 timestamp fields; the normal-phone notes editor grows from340px to701.7px. [First output, refinement and source replay](docs/reviews/v08/atlas-cold-115/phase2/REPLAY.md).

That experiment identifies a real capture bug: an external CDP browser records a null viewport. [The operated Skill121 correction](docs/reviews/v08/skill-evolution-121/README.md) reads the actual1440×817 page dimensions, keeps configured1440×960 dimensions unchanged, and preserves the complete native note in live and offline captures.

Earlier Kanso99 and Atlas100 choose sole-skill adoption; ordinary103 answers No / Conditional / Conditional and Kanso106 answers Conditional / Yes / Conditional. Their individual reasons, nine official-source comparisons and original failures remain in the [complete review register](docs/reviews/v08/README.md).

The original benchmark retains11 arms×3 attempts,30 outputs and three Stitch dependency-unavailable attempts. Independent visual review36 inspects all66 desktop/phone images and ranks the three Productive UI first outputs first of11 groups at81.75/100; the next group scores76.47. Original task failures and later repairs remain separate.

[Operate the original benchmark](https://susuky.github.io/productive-ui/arena/) · [Comparison method and results](https://susuky.github.io/productive-ui/compare/) · [Independent visual review](docs/reviews/v08/visual-cold-36/README.md) · [Three independent generation records](docs/arena/release31/README.md)

## Discoverability

The site provides readable initial HTML, product identity, installation instructions, original evidence, per-page canonical/social metadata, structured data and a maintained sitemap. Actual public responses and search observations are recorded separately.

The implementation and research also produced [AI Discoverability](https://github.com/susuky/ai-discoverability), a reusable skill for traditional SEO, GEO and LLMO that audits a site, implements changes and verifies the public result.

[Productive UI public verification](docs/discoverability/README.md)

## Contribute

Bring a concrete task, the current product or smallest reproduction, and the observed improvement. Keep before/after conditions comparable and record actual outcomes. Preserve original failed attempts and reviewer judgments.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
