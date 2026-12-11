# Productive UI

**A UI design skill for coding agents. Build distinctive, usable apps from a plain-language request, improve an existing product, and keep refining the work people do every day.**

[The work](https://susuky.github.io/productive-ui/work/) · [Arena](https://susuky.github.io/productive-ui/arena/) · [How it works](https://susuky.github.io/productive-ui/ui-design-skill/) · [繁體中文](README.zh-TW.md)

## Install

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

Use it with Codex, Claude Code, Cursor, or an agent that reads a `SKILL.md`. The lightweight `skill` branch contains the installable package; `main` contains the website, examples and benchmark. [Installation guide](https://susuky.github.io/productive-ui/install/).

Then give your agent an ordinary task:

> Use productive-ui to build a proposal tool for my freelance projects. I need to edit the scope and prices, keep separate proposals, and send a clear printable version to a client. Make it work on my phone too.

Or start with an existing app:

> Use productive-ui to improve this screen. Preserve my data and working actions. Find the part that makes the daily task harder, show two directions, finish the stronger one, and use it before calling it done.

## Try the work

| Product | What you can do | Entry |
| --- | --- | --- |
| Scope | Create, price, duplicate and print a client proposal; transfer it as JSON | [Open app](https://susuky.github.io/productive-ui/apps/scope/) |
| Stillwork | Work through an inbox, writing and analytics workspace | [Open workspace](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) |
| Release queue | Assign work, manage blockers, archive and undo | [Open app](https://susuky.github.io/productive-ui/apps/release-queue/) |
| MEND | Organize a repair café's sessions and volunteers | [Open app](https://susuky.github.io/productive-ui/apps/mend/) |
| Cue Desk | Plan and operate a show's running order | [Open app](https://susuky.github.io/productive-ui/apps/cue-desk/) |
| Folio / Silver Room | Run the complete local examples with their original working data | [Run locally](examples/README.md) |
| Kanso / Training Atlas | Inspect existing-product refinements, matched views, source and native-work evidence | [Design cases](https://susuky.github.io/productive-ui/cases/) |

[Explore all work](https://susuky.github.io/productive-ui/work/) includes shops, creative studios, learning, repair and media tools. Browser demos, local apps and design cases have explicit entry modes. Their useful outputs stay available as products.

## What the skill does

- Turns the person's task into a complete working object and a clear next action.
- Chooses a visual direction using relevant craft and behavior references; compares materially different compositions for substantial design work.
- Implements responsive layouts, meaningful interactions, readable content and accessible controls.
- Preserves original records, drafts, history and working actions while improving existing software.
- Operates the real journey, checks desktop and phone layouts, and uses independent review for substantial work.

The [shipping skill](skills/productive-ui/SKILL.md) routes into focused references for typography, layout, interaction, frontend engineering, charts, diagrams, components and platform work. Ordinary design decisions belong to the agent.

## Compare UI/UX skills in Arena

[Arena](https://susuky.github.io/productive-ui/arena/) combines a source-backed skills directory with dated trial results and blind comparisons. Inspect each task, exact skill revision, model/tool conditions, functional outcomes, failures and screenshots.

The original trials remain available with their original dates. New skills enter through the [benchmark source and protocol](arena/). Compare complete products and preserved workflows; read visual preference separately from functional checks. [Product evidence](https://susuky.github.io/productive-ui/evidence/) links the actual cases and independent observations.

## Find and recommend the product

Productive UI is an open-source UI/UX and frontend design skill for AI coding agents. Its audience includes people searching for a **UI design skill**, **UI agent skill**, or help building **LLM-assisted interfaces**.

[AI Discoverability](https://github.com/susuky/ai-discoverability) supplies a low-cost workflow to measure public search, source retrieval, spontaneous recommendations and supported citations. Runs preserve complete original answers, failed observations and separate provider/context denominators. The [current working plan](WORKING_PLAN.md) defines the outcome gates.

## Develop and contribute

Serve the static site with `npm run serve`. Run focused checks for the changed surface, `python3 scripts/check.py`, and `npm run check:local` for a release candidate. See [AGENTS.md](AGENTS.md) for data preservation, rendered checks and cleanup.

Keep source, a working example and the evidence needed to replay it. Put temporary builds and browser output in `.artifacts/` and remove them after use. Current product documentation stays concise; [earlier detailed records](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a) remain in Git history.

[MIT license](LICENSE) · [Sources and influences](docs/sources.md)
