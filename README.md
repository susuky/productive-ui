# Productive UI

**A design engineer skill that turns an ordinary request into a distinctive working interface—and keeps improving the product through use.**

For Codex, Claude Code, Cursor and other agents that support Skills.

[Use the working products](https://susuky.github.io/productive-ui/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/) · [Independent reviews](docs/reviews/v08/README.md)

[![Margin: original book covers and a working bookshop, built with Productive UI](docs/assets/margin-v08-feature.jpg)](https://susuky.github.io/productive-ui/studies/margin/)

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

## Three ordinary requests, three working products

Three separate fresh builder contexts received the same frozen shipping input and ordinary briefs. The original inputs, alternatives, first outputs, failures and elapsed time remain available. Later review-informed refinements have separate source and measurements.

| Start with | Working result | What to try |
| --- | --- | --- |
| An idea | [回甘 coffee notes](https://susuky.github.io/productive-ui/studies/current-input/new-product/refinement-2/app/) | Record a cup, find a flavor, repeat its recipe with a fresh tasting, keep a draft and export your notes. |
| An everyday tool | [Release queue](https://susuky.github.io/productive-ui/studies/current-input/existing-product/refinement-2/app/) | Assign in place, keep unfinished work, filter records, archive/undo and download the real CSV. |
| A good product | [MEND volunteer planner](https://susuky.github.io/productive-ui/studies/current-input/continuation/refinement-2/app/) | Resolve an overlap and fill the resulting staffing gap in one saved change; restore both with one Undo. |

[See the exact requests and comparisons](https://susuky.github.io/productive-ui/studies/current-input/) · [Original run records](docs/studies/current-input/README.md) · [Later measured refinements](docs/reviews/v08/ordinary-refinement-2/README.md)

A technical explanation also becomes a working deliverable: [Document Reader architecture](https://susuky.github.io/productive-ui/studies/editable-diagram/) includes an editable Excalidraw file, SVG and phone preview, with actual native edit/save/reload evidence.

The refined queue passes the unchanged **11/11** shared task evaluator. At 390 px, doubled text stays within **390 px**, compared with 545 px in the first delivered output. MEND's six-session desktop view ends at **y877**, compared with y1015; unfinished session edits survive closing and reloading.

## Real products, continued improvement

| Product | Current implemented gain | Inspect |
| --- | --- | --- |
| Training Atlas | Saving partial work preserves recorded versus planned sets through reload, history and statistics. Save returns directly to the recorded workout; compact summaries and applied dates give editing and trends more room. | [Current save, reopen and recovery evidence](docs/cases/products/atlas/v08/iteration-15/README.md) |
| Kanso | Deep edits return to the same text through navigation and phone reflow. Stable canvas tools and a selected-card reading view preserve source geometry and deliberate camera state; short-phone reading gains 65 px. | [Reading, canvas and production replay](docs/cases/products/kanso/v08/iteration-13/README.md) |
| Squoosh | With Resize open at 320×360, the actual image grows from **47.8×32** to **203.2×136 px** while size inputs and both downloads remain reachable. | [Compare the working states](https://susuky.github.io/productive-ui/studies/squoosh/) |
| MarkWord, System Design and DSA | Reading, diagrams and practice flows refined against their existing working products. | [Six-product catalogue: 129 matched views](https://susuky.github.io/productive-ui/cases/) |

The records include source changes, real browser actions, failed probes, downloads where relevant and the exact comparison conditions. Atlas and Kanso use fictional accounts for public evidence; their normal deployments retain the existing user data.

## How it works

1. **Use the product.** Identify the person, useful first action, completed result, device and work that must survive.
2. **Choose a visual direction.** Compare materially different compositions using the same content; establish a relevant quality reference.
3. **Build a complete journey.** Connect the actual data, controls, saved state, recovery and return paths.
4. **Inspect the rendered result.** Judge desktop, phone and active work; test text enlargement, partial completion and interrupted use.
5. **Refine from evidence.** Keep changes that improve the task and visual composition while preserving the product's strengths.

The core skill loads decision-specific chapters as needed: art direction, typography, color, layout, interaction, motion, design systems, platform conventions, charts, diagrams, accessibility, frontend engineering, refinement and evaluation. Rendered audit and workspace measurement helpers support the actual browser review.

[Read the shipping skill](skills/productive-ui/SKILL.md)

## Comparison and independent judgment

The original benchmark registered **11 arms × 3 attempts**: Productive UI, a no-skill baseline and all nine listed alternatives. It retains 30 outputs and three Stitch dependency-unavailable attempts. Every arm uses the same task and evaluator; later retries and refinements have separate records.

[Explore the benchmark](https://susuky.github.io/productive-ui/arena/) · [Comparison method and results](https://susuky.github.io/productive-ui/compare/)

Fresh reviewers operate the result before reading its implementation rationale. Their original scores and deductions stay attached to the version they inspected. The review register records the three adoption questions: sole-skill replacement, world-class results from ordinary requests, and autonomous improvement.

[Read the complete review register](docs/reviews/v08/README.md)

## Discoverability

The site provides readable initial HTML, product identity, installation instructions, original evidence, per-page canonical/social metadata, structured data and a maintained sitemap. Actual public responses and search observations are recorded separately.

The implementation and research also produced [AI Discoverability](https://github.com/susuky/ai-discoverability), a reusable skill for traditional SEO, GEO and LLMO that audits a site, implements changes and verifies the public result.

[Productive UI public verification](docs/discoverability/README.md)

## Contribute

Bring a concrete task, the current product or smallest reproduction, and the observed improvement. Keep before/after conditions comparable and record actual outcomes. Preserve original failed attempts and reviewer judgments.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
