# Productive UI

**Less UI. More work.** An Agent Skill for the software people actually work in: editors, dashboards, internal tools, inboxes, and data-heavy apps.


[**Try the live demo**](https://susuky.github.io/productive-ui/) · [Usage guide](docs/guide.md) · [Measured results](docs/results.md) · [繁體中文](README.zh-TW.md)

## Install

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Works with the Agent Skills format used by Codex, Claude Code, Cursor and other compatible agents. The skill is Markdown with a dependency-free browser measurement function. [Manual installation](docs/guide.md#manual-installation) · [Download ZIP](https://github.com/susuky/productive-ui/releases/latest)

Then ask your agent:

```text
Use productive-ui on the screen I use most.
Open it and complete the main task. Measure the baseline.
Remove redundant UI, preserve every feature, and fix friction.
Repeat the task on desktop and mobile.
Show matching screenshots and actual results.
```

## See the difference

[![Interactive before and after: twice as many visible conversations](docs/assets/comparison.png)](https://susuky.github.io/productive-ui/)


At the same 1440 × 900 viewport, with the same sample data and primary text sizes:

| Task | Before | After |
|---|---:|---:|
| [Inbox](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after): fully visible conversations | 4 | **8** |
| Inbox: workspace height | 616.61 px | **838 px (+35.9%)** |
| [Editor](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after): text area height | 474.61 px | **665.81 px (+40.3%)** |
| [Analytics](https://susuky.github.io/productive-ui/demo/?scene=analytics&mode=after): complete visible table rows | 0 | **6** |

[![Three working comparison layouts](docs/assets/demo.gif)](https://susuky.github.io/productive-ui/)

These are controlled examples with working controls, synthetic data, matching initial states and reproducible browser measurements. Search, reply, archive, undo, edit, save, reload, change date ranges, and export CSV yourself. [Method and complete screenshots](docs/results.md).

**A real release-to-release case:** We applied the skill to our own published v0.1.0 interface, fixed actual workflow defects, and removed four redundant status controls. [Before/after review, reproduction and evidence](docs/review.md).

## What the skill does

| The friction | The change |
|---|---|
| Secondary controls take up permanent rows | Put them where the work happens |
| Frequent actions are buried in menus | Make the next action visible and predictable |
| Search results disagree with the selected item | Preserve a valid selection and the user's place |
| Desktop panels disappear on a phone | Keep a usable list/detail flow and reachable controls |
| A filter changes the chart but not the export | Use the same filtered data and verify it |
| Edits look saved but disappear on reload | Exercise persistence, undo, and recovery |

**Observe → measure → remove friction → implement → replay the task → compare.**

Productive UI complements general design skills: focus it on operational workflows and the measurable result of using the product. Keep the existing visual language and framework when they work.

## Use it for real work

| Goal | Example prompt |
|---|---|
| Build | Use productive-ui to build the order queue. A user must find an overdue order, change its owner, and return to the list. |
| Improve | Use productive-ui on the editor. Reclaim the text area, keep all tools available, and verify saving and undo. |
| Review | Use productive-ui to review the analytics workflow. Report the most consequential reproducible failures before changing anything. |
| Full pass | Use productive-ui to open every screen, menu, dialog, and chart. Fix the failures, then repeat each affected task on desktop and mobile. |

[More prompts and a ten-minute walkthrough](docs/guide.md).

## Measure your own UI

The skill includes a portable [browser measurement function](skills/productive-ui/scripts/measure-workspace.mjs). Pass explicit selectors for the working region, rows, and primary text in your existing Playwright setup.

```js
import { measureWorkspace } from './skills/productive-ui/scripts/measure-workspace.mjs';
const result = await page.evaluate(measureWorkspace, {
  workspace: '#editor',
  records: '[data-note]',
  text: '.document-text'
});
```

It reports clipped visible height and area, fully visible records, text size and horizontal overflow. The [measurement recipes](skills/productive-ui/references/measure.md) explain how to compare equivalent tasks and count actions. The same function powers the public results.

## Reproduce & contribute

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
```

[![Browser checks](https://github.com/susuky/productive-ui/actions/workflows/check.yml/badge.svg)](https://github.com/susuky/productive-ui/actions/workflows/check.yml)

[Share a before/after case](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [Report a bug](https://github.com/susuky/productive-ui/issues/new?template=bug.yml) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

[Core skill](skills/productive-ui/SKILL.md) · [Sources and design influences](docs/sources.md) · [MIT license](LICENSE)
