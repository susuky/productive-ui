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
| Training Atlas | Evolution112 is deployed: complete pending-note recovery, actual recorded exercises, readable set headings and clear first-template creation. Fresh cold115 freezes 95 and passes its declared world-class rule; its four remaining deductions are public. | [Matched views, native operations and deployment](docs/cases/products/atlas/v08/iteration-112/README.md) |
| Kanso | Evolution113 is deployed: complete immediate typing, child orientation, direct mobile tags, full metadata and offline attachments. Four full notes, native relations, versions and PNG/CSV bytes survive fresh import and a whole-browser/runtime offline restart. Cold106’s 93 remains attached to105. | [Matched views, native operations and deployment](docs/cases/products/kanso/v08/iteration-113/README.md) |
| Squoosh | A transparent PNG opens as lossless WebP and downloads at 7,544 bytes with its complete alpha plane preserved. Explicit codec preferences take precedence. Earlier control, stale-download and recovery checks remain available. | [Compare the working states](https://susuky.github.io/productive-ui/studies/squoosh/) |
| MarkWord, System Design and DSA | Reading, diagrams and practice flows refined against their existing working products. | [Six-product catalogue: 442 paired views](https://susuky.github.io/productive-ui/cases/) |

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

## Comparison and independent judgment

Latest sealed product judgments: **Kanso105 93, Atlas112 95, Stillwork44 96, bookshop7 98 and MANRI10 96**. Atlas115 and Kanso106 pass their own preregistered world-class rules. Ordinary111 labels all three products Strong under its own rubric; its mobile-layout and photography timestamp deductions remain public. Successors45/8/11 have separate complete native replay.

[Kanso106](docs/reviews/v08/kanso-cold-106/phase1.md) accepts daily use and its preregistered world-class threshold. Five deductions concern title input, child-note orientation, mobile tag access, metadata width and prompt contrast; original failures and complete native comparisons remain available.

[Atlas107](docs/reviews/v08/atlas-cold-107/phase1.md) fails its immediate-reload note-edit replay twice and does not pass its world-class rule. Confirmed-save control runs, transfer of20 complete native records and 48 relationships, and whole-browser offline continuation pass. The subsequent repair has its own record.

[Atlas115](docs/reviews/v08/atlas-cold-115/phase1.md) independently authors a complete new workload against integrated112:20 native records,60 timestamp fields,two full long notes and ten sets survive fresh import and whole-browser/runtime offline continuation. It freezes95/100.

The [Kanso99](docs/reviews/v08/kanso-cold-99/phase2.md) and [Atlas100](docs/reviews/v08/atlas-cold-100/phase2.md) package reviews both choose Productive UI as their sole UI/UX skill and accept ordinary-brief world-class results and autonomous improvement. Each decision follows its own frozen UI review, nine official-source comparisons and recorded CLI operations. Their precise evidence scope and original deductions remain in the reports.

The newer [ordinary103 package review](docs/reviews/v08/ordinary-cold-103/phase2.md) answers **No / Conditional / Conditional** to sole-skill replacement, ordinary-brief world-class output and autonomous improvement. It would use Productive UI as its main web-product workflow and retain selected specialists. Its operated product scores are **Stillwork43 98, bookshop6 91 and MANRI9 91**. Pickup logistics and the studio inquiry destination drive the next implementation.

The latest [Kanso106 package review](docs/reviews/v08/kanso-cold-106/phase2.md) answers **Conditional / Yes / Conditional** to sole-skill adoption, autonomous product evolution, and novice world-class output. It adopts the sole workflow for bounded operational web products and retains selected specialists for their stated domains. Its ordinary Chinese repair-intake experiment preserves three complete records through the autonomous improvement cycle. [Skill114](docs/reviews/v08/skill-evolution-114/README.md) fixes its observed cross-framework version error and Chinese intake lookup; the original judgment stays frozen.

The original benchmark registered **11 arms × 3 attempts**: Productive UI, a no-skill baseline and all nine listed alternatives. It retains 30 outputs and three Stitch dependency-unavailable attempts. Every arm uses the same task and evaluator; later retries and refinements have separate records.

[Explore the benchmark](https://susuky.github.io/productive-ui/arena/) · [Comparison method and results](https://susuky.github.io/productive-ui/compare/)

Fresh reviewers operate the result before reading its implementation rationale. Their original scores and deductions stay attached to the version they inspected. The review register records the three adoption questions: sole-skill replacement, world-class results from ordinary requests, and autonomous improvement.

[Read the complete review register](docs/reviews/v08/README.md)

The [three release31 independent generations](docs/arena/release31/README.md) score 10/11, 11/11 and 11/11 on their first outputs. Trial1’s feedback-informed repair is recorded separately at 11/11. Every original completed output was replayed with the same evaluator; original scores and visual judgments remain.

The subsequent [anonymous visual review36](docs/reviews/v08/visual-cold-36/README.md) ranks the three new Productive UI first outputs **first of 11 groups at 81.75/100**; the next group scores 76.47. The reviewer inspected all 66 desktop/phone images and sealed its judgment before identities were revealed. All original outputs, scores and the separate first-output behavior failures remain visible.

[New installed capabilities and operated evidence](docs/reviews/v08/skill-breadth-35/HANDOFF.md) cover source-backed visual acceptance, edit hooks, brand/media production, searchable stack guidance, additional native diagram models and broader Apple guidance.

## Discoverability

The site provides readable initial HTML, product identity, installation instructions, original evidence, per-page canonical/social metadata, structured data and a maintained sitemap. Actual public responses and search observations are recorded separately.

The implementation and research also produced [AI Discoverability](https://github.com/susuky/ai-discoverability), a reusable skill for traditional SEO, GEO and LLMO that audits a site, implements changes and verifies the public result.

[Productive UI public verification](docs/discoverability/README.md)

## Contribute

Bring a concrete task, the current product or smallest reproduction, and the observed improvement. Keep before/after conditions comparable and record actual outcomes. Preserve original failed attempts and reviewer judgments.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
