# Productive UI

**A design engineer for your coding agent.**

Describe what people need. Productive UI chooses a visual direction, builds the working interface, uses it, and improves the product before handoff.

For Codex, Claude Code, Cursor and other agents that support Skills.

[Explore sixteen working projects](https://susuky.github.io/productive-ui/work/) · [繁體中文](README.zh-TW.md) · [Install](https://susuky.github.io/productive-ui/install/) · [Before / after](https://susuky.github.io/productive-ui/cases/)

[![Working interfaces built and refined with Productive UI](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## Install

Use Node.js **22.20 or later** with the [Skills CLI](https://github.com/vercel-labs/skills):

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

The install branch contains the shipping Skill and its license. Working examples, original reviews and [release verification](docs/reviews/v08/release-checks/completed-reviews-386/README.md) live here.

Then give your agent an ordinary request:

> Use $productive-ui to build a coffee tasting journal. I want to remember beans, flavors and recipes, find a cup worth repeating, and use it comfortably on my phone. Choose the design.

> Use $productive-ui to make this daily tool better looking and easier to use. Keep my existing data and operations.

> This product is already good. Use $productive-ui to find the next worthwhile improvement, implement it, and verify that my work survives.

## From direction to daily use

Productive UI connects the decisions a design engineer makes across the whole product:

| Moment | What the agent does |
| --- | --- |
| The first impression | Builds distinct compositions, chooses typography, color, imagery and spatial hierarchy, then compares actual rendered screens. |
| The ordinary task | Implements the complete flow, keeps primary work visible, and tests editing, undo, history, handoff and original files with real content. |
| The next improvement | Uses the product, identifies the most consequential friction, repairs it and repeats the same task on desktop and phone. |

The installed [60-file package](docs/reviews/v08/skill-refinement-405/PUBLIC-PACKAGE.md) loads the relevant guidance and tools for the current task: visual direction, brand material, interaction, accessibility, motion, charts, editable diagrams, Apple platforms and frontend implementation.

## From a brief to something you can use

| Product | Try it | Follow the design |
| --- | --- | --- |
| [Frame Studio / 留白](https://susuky.github.io/productive-ui/studies/frame-studio/) | Bring artwork, choose materials and prepare a complete framing quote. | [Ordinary brief](docs/reviews/v08/novice-builder-201/README.md) · [Refinement](docs/reviews/v08/interface-refinement-319/README.md) |
| [MANRI / 慢日](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | Send original references and continue a photography inquiry. | [Two visual directions](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | Run a show, correct its running order and hand over the complete work. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |
| [Shoe Bench / 履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | Receive original photos, record payments and complete pickup. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[Explore all sixteen working projects](https://susuky.github.io/productive-ui/work/) · [Browse the before/after catalogue](https://susuky.github.io/productive-ui/cases/)

## Improve the product through use

**Training Atlas:** the daily log moves from663.5px to312.75px on a390px phone; the320px active-workout card shrinks from573.56px to196.31px while retaining its full content. The complete365-record input,6original attachments and12drafts continue through whole-process cold offline and two empty recipients. [Matched before/after and complete work](docs/reviews/v08/actual-refinement-396/README.md).

**Kanso:** read and edit a complete reference beside your main note without losing its position. With direct text200%, the new-note action falls from180px to54px. All original35notes,136versions,25attachments, aliases, links and draft survive complete daily work; the400output contains38notes and144versions. [Matched conditions](docs/reviews/v08/skill-cold-400/PUBLICATION-HANDOFF.md) · [Build and run the complete source](docs/reviews/v08/skill-cold-400/PORTABLE.md).

**Cue Desk:** the first cue rises from608.39px to248.61px at320px. Full-length notes retain their editing position; cancellation, undo and later unrelated work remain consistent. Complete original work survives installed update, offline-first cold navigation and two empty recipients; the final native workspace has8shows,30cues,3drafts and113history entries. [Two compositions and complete before/after](docs/reviews/v08/actual-refinement-402/README.md) · [Operate the candidate](docs/reviews/v08/actual-refinement-402/candidate/index.html).

**Silver Room:** scan-only rolls follow the correct workflow, reversals remain visible in history, and customer delivery stays with the complete work order. The final workspace contains 22 orders, 147 history entries, seven drafts and 42 original files. [Before/after, preserved failures and complete replay](docs/reviews/v08/film-refinement-383/REPORT.md).

[Complete candidates, original inputs and replay material](docs/reviews/v08/release-checks/completed-reviews-386/README.md).

## Independent reviews

Reviewers receive ordinary tasks and complete workspaces, seal their own criteria and first impressions, operate the product, then assess the Skill through a new build and comparison with nine official alternatives. Original failures and scores stay attached to the exact source reviewed.

| Exact reviewed product | Score | Daily use | World-class judgment |
| --- | ---: | --- | --- |
| [Cue 380 · review 388](docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |
| [Atlas396 · review401](docs/reviews/v08/atlas-cold-401/product-verdict-sealed.md) | 90.62/100 | Yes | No |
| [Atlas369 · review381](docs/reviews/v08/atlas-cold-381/FINAL-REVIEW.md) | 8.19/10 | Yes | No |
| [Kanso400 · review403](docs/reviews/v08/kanso-cold-403/PRODUCT-VERDICT.md) | 89.3/100 | Yes | No |
| [Kanso 379 · review 382](docs/reviews/v08/kanso-cold-382/score-sealed.md) | 93/100 | Yes, verified Chromium 159 | No |
| [Silver Room 351 · review 375](docs/reviews/v08/film-cold-375/REPORT.md) | 86/100 | Not as the sole studio system | No |

Each score belongs to the exact source and the reviewer's original scale. The400operator's [91/100 outcome](docs/reviews/v08/skill-cold-400/product-outcome-sealed.md) and the later fresh403review's89.3/100 remain separate. Cue402 has complete implementation evidence and awaits its own independent judgment.

The current [fixed60-file Skill405](docs/reviews/v08/skill-refinement-405/PUBLIC-PACKAGE.md) starts existing-product work with one actual task, loads further guidance when a real decision needs it, and distinguishes native browser zoom from three text-enlargement modes. Its native-modal correction passes13measurement cases and preserves the entire119,104-byte Cue workspace. The earlier Skill399 adoption judgments remain [89/100](docs/reviews/v08/skill-cold-400/skill-adoption-sealed.md) and [82.15/100](docs/reviews/v08/atlas-cold-401/phase2-verdict-sealed.md); both chose it as a main UI Skill and retained specialists. The fixed405ordinary-brief experiment is recorded separately.

[Complete review register](docs/reviews/v08/README.md) · [Comparison method](https://susuky.github.io/productive-ui/compare/) · [Earlier release notes and judgments](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/README.md).

## Work with existing sources

Start from a running app, a screenshot, existing brand material or a native diagram. The Skill includes [live interface selection](docs/studies/live-selection/README.md), [editable diagram workflows](docs/studies/source-import/README.md), [rendered accessibility measurement](skills/productive-ui/references/measure.md) and [Apple platform routes](skills/productive-ui/references/apple-guidance.md).

## Discoverability

The public site has readable initial HTML, canonical and social metadata, structured data, a sitemap and traceable evidence. [Public observations](docs/discoverability/README.md).

This work produced the separate [AI Discoverability repository](https://github.com/susuky/ai-discoverability) for traditional SEO, GEO and LLMO. Its [actual publication case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391) records readable initial HTML, current evidence navigation and observed public responses. Google rank one for the unquoted query productive-ui remains an unmet target in the retained observation.

## Contribute

Bring a concrete task, the current product and the improvement you observed. Keep before/after conditions comparable and preserve the original outcomes.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
