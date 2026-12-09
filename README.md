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

The install branch contains the shipping Skill and its license. Working examples, original reviews and [release verification](docs/reviews/v08/release-checks/completed-reviews-425/README.md) live here.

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

The installed [60-file package](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) loads the relevant guidance and tools for the current task: visual direction, brand material, interaction, accessibility, motion, charts, editable diagrams, Apple platforms and frontend implementation.

## From a brief to something you can use

| Product | Try it | Follow the design |
| --- | --- | --- |
| [Frame Studio / 留白](https://susuky.github.io/productive-ui/studies/frame-studio/) | Bring artwork, choose materials and prepare a complete framing quote. | [Ordinary brief](docs/reviews/v08/novice-builder-201/README.md) · [Refinement](docs/reviews/v08/interface-refinement-319/README.md) |
| [MANRI / 慢日](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | Send original references and continue a photography inquiry. | [Two visual directions](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | Run a show, correct its running order and hand over the complete work. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |
| [Shoe Bench / 履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | Receive original photos, record payments and complete pickup. | [Actual before/after](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[Explore all sixteen working projects](https://susuky.github.io/productive-ui/work/) · [Browse the before/after catalogue](https://susuky.github.io/productive-ui/cases/)

## Improve the product through use

**Training Atlas 414:** the current workout becomes one ordered training sheet, with actual weights and recent sessions close at hand. At 320px with 200% text, the Plan editor's usable height grows from **49px to 642px**. The complete 379-record input continues into 383 records, retaining all seven media entries and the twelve remaining drafts. [Matched before/after](docs/reviews/v08/actual-refinement-414/REPORT.md) · [Build and run](docs/reviews/v08/actual-refinement-414/PORTABLE.md).

**Kanso 419 — one ordinary request:** an independent builder received frozen Skill 416 and a running product, chose between two rendered compositions, and built the Index reading/editing experience. The final complete workspace has **37 notes, 142 versions and 25 attachments**, including the original unfinished draft, and was continued in a genuinely empty recipient. [Exact task, source and complete work](docs/reviews/v08/novice-builder-419/REVIEWER-START.md).

**Kanso 415:** native alias selection, compact phone writing and a clear page margin were operated with full original work. Its independent reviewer continued **41 notes, 156 versions and 25 attachments** and retained every original note/version payload. [Actual changes](docs/reviews/v08/actual-refinement-415/RESULTS.md) · [Independent 420 judgment](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md).

**Cue Desk 411:** a continuous running order keeps the current cue and its neighbors visible; a short-phone editor retains its working space. The independent reviewer continued **10 shows, 32 cues, 133 history records and three drafts**. [Complete candidate](docs/reviews/v08/actual-refinement-411/REVIEWER-START.md) · [Actual work and verdict](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md).

[Earlier complete products and original outcomes](docs/reviews/v08/README.md).


## Independent reviews

Reviewers seal their own criteria and first impressions, operate complete work, and retain their original failures and scores. Product judgments precede Skill/source assessment.

| Exact reviewed product | Original score | Daily use | World-class judgment |
| --- | ---: | --- | --- |
| [Atlas 414 · review 422](docs/reviews/v08/atlas-cold-422/PRODUCT-VERDICT.md) | 85/100 | Yes | No |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

The [fixed 60-file Skill 416](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) brings visual composition earlier and reduces the three main workflow texts by **33.1%**. Its [independent source assessment](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) is **8.70/10: install Yes, primary Yes, sole replacement of all nine No**. The ordinary-brief 419 output has its own exact source and evaluation record.

[Complete review register](docs/reviews/v08/README.md) · [Comparison method](https://susuky.github.io/productive-ui/compare/) · [Earlier release notes and judgments](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.md).


## Work with existing sources

Start from a running app, a screenshot, existing brand material or a native diagram. The Skill includes [live interface selection](docs/studies/live-selection/README.md), [editable diagram workflows](docs/studies/source-import/README.md), [rendered accessibility measurement](skills/productive-ui/references/measure.md) and [Apple platform routes](skills/productive-ui/references/apple-guidance.md).

## Discoverability

The public site has readable initial HTML, canonical and social metadata, structured data, a sitemap and traceable evidence. [Public observations](docs/discoverability/README.md).

This work produced the separate [AI Discoverability repository](https://github.com/susuky/ai-discoverability) for traditional SEO, GEO and LLMO. Its [actual publication case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391) records readable initial HTML, current evidence navigation and observed public responses. Google rank one for the unquoted query productive-ui remains an unmet target in the retained observation.

## Contribute

Bring a concrete task, the current product and the improvement you observed. Keep before/after conditions comparable and preserve the original outcomes.

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
