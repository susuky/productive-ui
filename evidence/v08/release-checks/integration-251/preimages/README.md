# Productive UI

**A design engineer for your coding agent.**

Describe what people need. Productive UI chooses a visual direction, builds the working interface, uses it, and improves the product before handoff.

For Codex, Claude Code, Cursor and other agents that support Skills.

[Explore thirteen working projects](https://susuky.github.io/productive-ui/work/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/)

[![Working interfaces built and refined with Productive UI](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## Install

Use Node.js **22.20 or later** with the [Skills CLI](https://github.com/vercel-labs/skills):

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

The install branch contains the shipping Skill and its license. Working examples and review records live here.

Then give your agent an ordinary request:

> Use $productive-ui to build a coffee tasting journal. I want to remember beans, flavors and recipes, find a cup worth repeating, and use it comfortably on my phone. Choose the design.

> Use $productive-ui to make this daily tool better looking and easier to use. Keep my existing data and operations.

> This product is already good. Use $productive-ui to find the next worthwhile improvement, implement it, and verify that my work survives.

## From a brief to something you can use

| Product | Try the work | See how it evolved |
|---|---|---|
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | Bring an artwork, choose materials, compare prices and save a complete framing quote. | [Ordinary brief and first delivery](docs/reviews/v08/novice-builder-201/README.md) · [Working refinements](docs/reviews/v08/ordinary-evolution-238/HANDOFF.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | Prepare an inquiry with original reference images, then manage follow-up in the photographer workspace. | [Original brief and two visual directions](docs/reviews/v08/brand-first-40/README.md) · [Latest changes](docs/reviews/v08/ordinary-evolution-238/HANDOFF.md) |
| [頁邊 bookshop](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/) | Discover a book, reserve it for pickup and continue with a second reservation. | [Pickup dates, native data and matched phone layouts](docs/reviews/v08/bookshop-date-233/HANDOFF.md) |
| [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | Move between conversations and complete documents, then keep or transfer your work. | [Current working improvements](docs/reviews/v08/ordinary-evolution-238/HANDOFF.md) |
| [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/) | Use your original artwork, choose print details and prepare a production quote on a phone. | [Current before/after](docs/reviews/v08/ordinary-evolution-238/HANDOFF.md) |
| [借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/) | Lend community tools, correct existing loans and reservations, continue drafts and restore complete records. | [Ordinary brief and sealed assessment](docs/reviews/v08/sole-skill-cold-240/PRODUCT-SCORE.md) · [Native before/after](https://susuky.github.io/productive-ui/reviews/v08/borrowed-evolution-243/) |

The [full gallery](https://susuky.github.io/productive-ui/work/) also includes a festival, volunteer planner, release tool, image editor and daily-product redesigns.

## Improve the product through use

The agent takes responsibility for the visual direction and the user's complete journey:

1. **Start with the actual work.** Identify the person, next useful action, completed result and work that must survive.
2. **Render different directions.** Compare composition, typography and material using the same real content.
3. **Build the complete journey.** Connect real controls, data, saved state, recovery and the next visit.
4. **Use the result.** Operate desktop and phone layouts, long content, enlarged text and interrupted work.
5. **Improve the costly moment.** Find repeated setup, lost context or unnecessary steps; implement the most useful change and replay the adjacent actions.

Training Atlas241 distinguishes recorded sets from the complete plan and expands the desktop workspace from 768 px to 1,101 px. Add, correction, restore and the next Save retain all 91 original records and three original images. Kanso239 shows nine complete note rows in the same desktop workspace, up from five, and search opens the selected note directly. [Actual Atlas delivery](docs/reviews/v08/atlas-refinement-241/RESULTS.md) · [Kanso delivery and native work](docs/reviews/v08/actual-refinement-239/RESULTS.md) · [Current before/after](https://susuky.github.io/productive-ui/cases/).

The Skill loads relevant chapters when needed: art direction, typography, color, layout, interaction, motion, accessibility, design systems, platforms, charts, diagrams, frontend engineering and refinement. [Read the shipping Skill](skills/productive-ui/SKILL.md).

## Independent reviews

Fresh reviewers operate the product and seal their judgments before reading the Skill and official alternatives. Each result identifies the exact version, original work, observed problems and subsequent repairs.

| Reviewed input | Score | Daily use | World-class decision |
|---|---:|---|---|
| Stillwork238 · cold242 | 89.25/100 | Yes | No |
| 頁邊233 · cold242 | 89.25/100 | Yes | No |
| MANRI238 · cold242 | 93/100 | Yes | Yes |
| Morrow238 · cold242 | 94/100 | Yes | Yes |
| Frame238 · cold242 | 97.25/100 | Yes | Yes |
| Training Atlas241 · cold244 | 8.4/10 | Yes | No |
| Kanso239 · cold244 | 8.5/10 | Conditional: long-form reading position | No |

[Five-product cold242](docs/reviews/v08/ordinary-cold-242/product-review-sealed.md) · [Atlas and Kanso cold244](docs/reviews/v08/actual-cold-244/03-sealed-final-review.md) · [Every earlier verdict](docs/reviews/v08/README.md).

Cold242 chooses Productive UI as its sole daily UI/UX Skill after operating five products and building and refining a pickup desk. Its separate [Skill assessment](docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md) scores 85.75/100. The ordinary-build [cold240 assessment](docs/reviews/v08/sole-skill-cold-240/ADOPTION.md) chooses it as the primary Skill and retains four specialist packages. Both preserve their executed work, official-source comparisons and independent adoption reasons. The earlier [cold211 sole-Skill decision](docs/reviews/v08/ordinary-cold-211/phase2-report.md) remains attached to its own reviewed versions.

[Complete review register](docs/reviews/v08/README.md) · [Comparison method](https://susuky.github.io/productive-ui/compare/) · [Original benchmark](https://susuky.github.io/productive-ui/arena/) · [Before/after catalogue](https://susuky.github.io/productive-ui/cases/).

## Work with existing sources

The same workflow supports [live interface selection](docs/studies/live-selection/README.md), [native diagram editing](docs/studies/source-import/README.md), [rendered accessibility audits](skills/productive-ui/references/measure.md), [Apple platform guidance](docs/reviews/v08/apple-guidance-29/report.md) and [original photographic material](docs/reviews/v08/skill-evolution-125/README.md).

[Oil UI reference study](docs/reviews/v08/release-checks/integration-80/reference-study.md) records operated examples and the visual and interaction lessons used in the work.

## Discoverability

The public site includes readable initial HTML, installation instructions, original evidence, canonical and social metadata, structured data and a sitemap. [Public verification and search observations](docs/discoverability/README.md).

This work also produced [AI Discoverability](https://github.com/susuky/ai-discoverability), a separate Skill for traditional SEO, GEO and LLMO. The retained Google observation for `productive-ui` has not reached the rank-one target.

## Contribute

Bring a concrete task, the current product or a small reproduction, and the improvement you observed. Keep before/after conditions comparable and preserve original outcomes.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
