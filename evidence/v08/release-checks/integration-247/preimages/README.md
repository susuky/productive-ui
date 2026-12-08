# Productive UI

**A design engineer for your coding agent.**

Describe what people need. Productive UI chooses a visual direction, builds the working interface, uses it, and improves the product before handoff.

For Codex, Claude Code, Cursor and other agents that support Skills.

[Explore twelve working projects](https://susuky.github.io/productive-ui/work/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/)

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
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | Bring an artwork, choose materials, compare prices and save a complete framing quote. | [Ordinary brief and first delivery](docs/reviews/v08/novice-builder-201/README.md) · [Working refinements](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | Prepare an inquiry with original reference images, then manage follow-up in the photographer workspace. | [Original brief and two visual directions](docs/reviews/v08/brand-first-40/README.md) · [Latest changes](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [頁邊 bookshop](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/) | Discover a book, reserve it for pickup and continue with a second reservation. | [Pickup dates, native data and matched phone layouts](docs/reviews/v08/bookshop-date-233/HANDOFF.md) |
| [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | Move between conversations and complete documents, then keep or transfer your work. | [Current working improvements](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/) | Use your original artwork, choose print details and prepare a production quote on a phone. | [Current before/after](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |

The [full gallery](https://susuky.github.io/productive-ui/work/) also includes a festival, volunteer planner, release tool, image editor and daily-product redesigns.

## Improve the product through use

The agent takes responsibility for the visual direction and the user's complete journey:

1. **Start with the actual work.** Identify the person, next useful action, completed result and work that must survive.
2. **Render different directions.** Compare composition, typography and material using the same real content.
3. **Build the complete journey.** Connect real controls, data, saved state, recovery and the next visit.
4. **Use the result.** Operate desktop and phone layouts, long content, enlarged text and interrupted work.
5. **Improve the costly moment.** Find repeated setup, lost context or unnecessary steps; implement the most useful change and replay the adjacent actions.

Training Atlas brings the ongoing workout forward and keeps complete unfinished plans through cold offline reopening and native restore. Its latest 320 px revision moves the continuing action from y293 to y203. Kanso keeps editable blank paragraphs compact, resolves aliases online and offline, and retains successful body-search results when an optional lookup fails. [Current before/after](https://susuky.github.io/productive-ui/cases/) · [Delivered versions and complete evidence](docs/reviews/v08/release-checks/integration-231/RESULTS.md).

The Skill loads relevant chapters when needed: art direction, typography, color, layout, interaction, motion, accessibility, design systems, platforms, charts, diagrams, frontend engineering and refinement. [Read the shipping Skill](skills/productive-ui/SKILL.md).

## Independent reviews

Fresh reviewers operate the product and seal their judgments before reading the Skill and official alternatives. Each result identifies the exact version, original work, observed problems and subsequent repairs.

| Reviewed product | Score | Daily use | World-class decision |
|---|---:|---|---|
| Stillwork 54 | 92/100 | Yes | No |
| 頁邊 17 | 96/100 | Yes | Yes |
| MANRI 21 | 90/100 | No | No |
| Morrow 4 | 93/100 | Yes | No |
| Frame Studio refinement 2 | 97.5/100 | Yes | Yes |
| Training Atlas, integration202 | 85.2/100 | Yes | No |

[Five-product review 211](docs/reviews/v08/ordinary-cold-211/phase1-sealed.md) · [Earlier reviews](docs/reviews/v08/README.md) · [Atlas review](docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md).

After operating all five complete products, [cold211](docs/reviews/v08/ordinary-cold-211/phase2-report.md) chooses Productive UI as the sole daily UI/UX Skill and supports removing the nine overlapping packages for these jobs. It accepts autonomous improvement and a novice's path to world-class results through revision, with two of five reviewed products meeting its fixed world-class gate.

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
