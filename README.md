# Productive UI

### More room for the work. Fewer steps to finish it.

An agent skill for editors, dashboards, and tools people use all day. Reclaim the workspace, shorten repeated actions, and verify the entire task.

[**Try the interactive demos →**](https://susuky.github.io/productive-ui/) · [Usage guide](docs/guide.md) · [Results](docs/results.md) · [繁體中文](README.zh-TW.md)

[![Three working before-and-after comparisons](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

## Install

Run from the project you want to improve:

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Choose your coding agent in the installer. Supports the Agent Skills format used by Codex, Claude Code, Cursor, and other compatible agents. The installer requires Node.js 22.20+; the skill itself is Markdown. [Manual install →](docs/guide.md#manual-installation)

Then give it a real task:

```text
Use productive-ui to improve this screen.
Keep every feature. Reclaim the workspace, shorten repeated actions,
and verify the whole task on desktop and mobile.
Show the before-and-after evidence.
```

For agents that support explicit skill mentions, use `$productive-ui`.

## What changes

A document editor opens with six rows of navigation, titles, help, and buttons. The document starts halfway down the screen. A compact save indicator and a useful toolbar can return that space to writing.

Productive UI gives your agent a repeatable way to make those choices:

| When you see… | The skill directs the agent to… |
|---|---|
| Secondary actions consuming full-width rows | Move them into an existing toolbar or their related component |
| A heading, subtitle, badge, and caption saying the same thing | Keep the information once, at the point of use |
| A beautiful screen that hides the common action | Make the frequent path visible and predictable |
| Animation delaying typing, selection, or switching | Let the action happen immediately |
| Desktop columns squeezed onto a phone | Use a focused list/detail flow |
| A chart with unlabeled units or missing values shown as zero | Preserve the meaning of the data |
| A save button that looks successful | Verify the result after navigation or reload |
| A review based on one screenshot | Complete the task, recover from a mistake, and try the relevant states |

Keep useful context, readable text, accessible names, and comfortable controls. Density comes from removing repetition.

## Try three working comparisons

| Demo | Try it |
|---|---|
| [**Inbox**](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | Search, open a conversation, reply, archive, and undo |
| [**Editor**](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after) | Choose a note, edit, save, reload, and switch layouts |
| [**Analytics**](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after) | Change the date range, compare chart and table, inspect a missing day |

Switch **Before / After** to compare the same sample data and features. These are purpose-built examples with reproducible geometry and interaction checks. [Measurements and method →](docs/results.md)

The demos run in your browser with sample data. Open `docs/demo/index.html` directly for offline use.

## Measured in the demos

| At the same 1440 × 900 viewport | Before | After |
|---|---:|---:|
| Fully visible inbox conversations | 4 | **7** |
| Inbox workspace height | 616.61 px | **789 px (+28%)** |
| Editor text area height | 474.61 px | **665.81 px (+40.3%)** |

The message and editor text keep the same font size. All **12 browser checks pass**, including save/reload, undo, storage failures, CSV contents, and phone navigation. [Screenshots, measurements, and reproduction steps →](docs/results.md)

## Use it on your product

**Fix one crowded screen**

```text
Use productive-ui on the inbox. Keep search, assignment, replies,
and filters easy to find. Remove redundant chrome and test
search → open → reply → archive → undo.
```

**Review a whole application**

```text
Use productive-ui to review every screen and feature.
Explore navigation, menus, dialogs, tables, charts, and settings.
Fix what you find and repeat each failed task after the fix.
Show which surfaces were exercised.
```

**Improve a chart**

```text
Use productive-ui on this dashboard. Make the question, units,
time range, and missing data clear. Verify that every filter
changes the chart and the underlying table consistently.
```

**Make a phone workflow usable**

```text
Use productive-ui to make this editor usable at 390px width.
I need to find a note, edit it, save, and return to the list.
Keep the keyboard from covering the action I need next.
```

[More examples and the ten-minute walkthrough →](docs/guide.md)

## How the skill works

**Observe → remove friction → build → exercise → inspect → recheck.**

The core skill stays small. It loads four references when needed:

- [Layout](skills/productive-ui/references/layout.md): workspace height, density, responsive panels.
- [Interaction](skills/productive-ui/references/interaction.md): keyboard, touch, IME, undo, persistence, motion.
- [Charts](skills/productive-ui/references/charts.md): units, time, missing data, filters, accessible inspection.
- [Review](skills/productive-ui/references/review.md): exploratory tasks, state coverage, comparison methods.

It works with your existing stack and design system. The output is a changed interface and evidence from the task you asked it to improve.

## Contribute a before & after

[Share a screen you made better](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml). Use the same viewport, data, and task; show what changed and how you checked it.

[Contribution guide](CONTRIBUTING.md) · [Launch kit](docs/launch.md)

## Influences

This project grew from studying [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), [Stitch Skills](https://github.com/google-labs-code/stitch-skills), [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills), [Taste](https://github.com/Leonxlnx/taste-skill), [Impeccable](https://github.com/pbakaus/impeccable), [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [Hallmark](https://github.com/Nutlope/hallmark), [Diagram Design](https://github.com/cathrynlavery/diagram-design), and [Apple Design Skill](https://github.com/dickwu/apple-design-skill).

The skill, demos, and workflow are written for Productive UI. [Source notes and design choices →](docs/sources.md)

## License

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky).
