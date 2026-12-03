# Use Productive UI

[繁體中文](guide.zh-TW.md) · [Back to the project](../README.md)

Start with a screen you use every day: a table you keep scrolling, an editor crowded by toolbars, or a form that loses your input. Give the agent a task to complete and let it improve the interface around that task.

## Install

Run this from your app's project directory with **Node.js 22.20 or later**:

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Choose your coding agent in the installer. The default scope is the current project. To select an agent directly:

```bash
npx skills add susuky/productive-ui --skill productive-ui -a codex
```

For Claude Code, use `-a claude-code`. For other agents, use the installer's chooser and its [current supported-agent list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). The Node requirement and installation options come from the [skills CLI documentation](https://github.com/vercel-labs/skills).

### Manual installation

Clone this repository beside your app:

```bash
git clone https://github.com/susuky/productive-ui.git ../productive-ui-skill
```

Copy the complete `skills/productive-ui` directory into your app's skill location.

| Agent | Destination inside your app |
|---|---|
| Codex | `.agents/skills/productive-ui/` |
| Claude Code | `.claude/skills/productive-ui/` |

**macOS or Linux, Codex:**

```bash
mkdir -p .agents/skills/productive-ui
cp -R ../productive-ui-skill/skills/productive-ui/. .agents/skills/productive-ui/
```

**Windows PowerShell, Codex:**

```powershell
New-Item -ItemType Directory -Force .agents/skills/productive-ui | Out-Null
Copy-Item ../productive-ui-skill/skills/productive-ui/* .agents/skills/productive-ui/ -Recurse -Force
```

For Claude Code, replace `.agents` with `.claude` in the copy commands. Keep `SKILL.md`, `references/`, `scripts/`, and `agents/` together. The repository's showcase and documentation stay outside the installed skill.

## Measure and audit your first change

Use the two dependency-free browser functions in an existing evaluation or Playwright test. Point them at the actual working region and replay the same task before and after.

```js
import { measureWorkspace } from './skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

The meter reports clipped workspace geometry and complete rows. The audit records text contrast and size, control names and targets, page overflow, and paint requiring visual review. It includes form values, placeholders, selected options, and SVG text. Keep the selectors, viewport, thresholds, and raw findings with the comparison.

[Measurement recipes](../skills/productive-ui/references/measure.md) · [Audit recipe](../skills/productive-ui/references/accessibility.md#browser-audit-recipe) · [Demo results](results.md) · [Codex Fleet case](cases/codex-fleet.html) · [Arena](arena/index.html)

## Your first ten minutes

Use one workflow with an observable result. A useful first task is "find an overdue ticket, change its owner, and return to the filtered list."

| Time | Your action |
|---|---|
| 0–2 minutes | Start your app and open a crowded screen. Pick the task you want to make easier. |
| 2–4 minutes | Give the agent the URL, task, important device sizes, and any existing product requirements. |
| 4–8 minutes | Let it inspect the screen, attempt the task, and make a focused improvement. |
| 8–10 minutes | Compare the same screen and repeat the task. Keep the change when the result is useful and the workflow still completes. |

For a longer implementation, use these ten minutes to establish the starting state and a concrete first change.

Paste this into your coding agent:

```text
Use Productive UI to improve the ticket list at http://localhost:3000.

The task is to find an overdue ticket, change its owner, and return
to the same filtered list. Keep the current design system.
Test at 1440 × 900 and 390 × 844.

Open the app, attempt the task, fix the biggest friction, and complete
the task again through the actual interface. Show before/after
screenshots and explain what you actually checked.
```

When your agent supports explicit skill mentions, start the prompt with `Use $productive-ui`. Natural language works as the request; use the invocation format your agent exposes.

## Prompts for real work

### Dashboard

```text
Use Productive UI on this dashboard. The daily task is to identify
the worst-performing service, inspect the time range, and open its
events. Put that decision in the first screen, reduce repeated
headers, and keep the existing colors and components. Check the
values and filters while testing the flow.
```

### Editor

```text
Use Productive UI to improve this document editor. Give the document
more working space and keep frequent editing actions discoverable.
Create a note, paste text, format a heading, undo, redo, and reopen
the saved note. Test a short laptop viewport and the mobile layout.
```

### Chart

```text
Use Productive UI to improve this weekly activity chart. Make the
unit, period, and selected series clear. Check a known data point,
a zero, and a missing interval. Make the details available with
keyboard and touch, and preserve the selected range when returning
from a record.
```

### Mobile form

```text
Use Productive UI on the mobile reply form. Finish writing and
sending a reply with the software keyboard open. Keep the current
draft after a failed send. Check a long message, Chinese composition
input, and returning to the conversation.
```

### Code review

```text
Use Productive UI to review this UI change. Open the affected
screens and complete the changed workflow. Report findings with
reproduction steps, the observed result, and the user impact.
Check the existing design system, keyboard behavior, and saved
state. Leave the code unchanged.
```

### Full product pass

```text
Use Productive UI to improve every surface in this app. Cover the
navigation, menus, settings, editors, tables, charts, and dialogs.
Exercise each feature through its saved result. Fix the issues you
find, then repeat the original steps. Include a coverage table and
before/after examples of the changes.
```

Give the agent access to the running app and the project tools it needs. When a task depends on a phone keyboard or native gesture, include that target device in the setup.

## What a useful delivery contains

Expect a working change and enough evidence to judge it:

| Deliverable | What to look for |
|---|---|
| Updated interface | The requested task is easy to find and complete |
| Before/after view | Same screen, data, viewport, zoom, and starting state |
| Behavior checks | Actual actions, resulting values, persistence, and recovery |
| Focused explanation | What changed and how it affects the work |
| Remaining blocker, if any | The exact action or target surface that is still blocked |

For a review request, expect findings and reproduction steps. For an implementation request, expect the changes and a recheck of the affected task.

## Compare results fairly

Choose measurements that describe the problem you are fixing.

| Problem | Useful measure | How to compare |
|---|---|---|
| Too much chrome | Unobscured working height | Same viewport and zoom; exclude overlays |
| Endless scrolling | Fully visible useful rows | Same records and starting scroll position |
| Hidden actions | Steps to finish the task | Same task, entry point, and definition of a step |
| Lost edits | Saved and restored result | Edit, navigate away, return, and reload when expected |
| Slow interaction | Observed response time | Same environment, with traces or repeated timed runs |

Pair space measurements with task completion and readability. A shorter toolbar helps when the content becomes easier to use and the controls remain discoverable.

Set percentage targets for a particular product requirement. If a transcript tool requires at least 75% of its available height for reading, measure that region. Choose the editor, dashboard, and form layouts from their own tasks.

Label the evidence where it appears:

- **Measured result:** an observation from the running implementation.
- **Proposed target:** the result you want the next change to meet.
- **Designed example:** a controlled demonstration of a layout or interaction pattern.

Use screenshots from the actual render. Keep speed claims tied to timing evidence.

## Work with your existing design system

Your task and project requirements define the outcome. The existing design system supplies the visual language. Productive UI guides the layout, interaction, state handling, and task-based review.

| Source | Use it for |
|---|---|
| Project requirements | User task, supported devices, data behavior, explicit layout constraints |
| Existing design system | Components, type, color, spacing, and consistent interaction patterns |
| Productive UI | Working space, obvious actions, complete workflows, recovery, and evidence |
| Specialist skills | A specific chart, animation, browser API, native platform, or visual direction |

Load a specialist skill when its subject matters to the current change. Resolve a conflict by following the task: frequent tab changes need immediate feedback; a spatial transition may benefit from motion. A product dashboard benefits from readable comparisons; a brand page has different space requirements.

## Update

For an installer-managed copy:

```bash
npx skills update productive-ui
```

For a manual copy, update the cloned repository and copy its `skills/productive-ui/` contents into the same destination.

## Choose the relevant design references

The [core skill](../skills/productive-ui/SKILL.md) routes each task to the references that change its design decisions. The installed directory includes all 13:

| Decision | Reference |
|---|---|
| Reading hierarchy, CJK, numeric alignment | [Typography](../skills/productive-ui/references/typography.md) |
| Semantic palette, states, dark mode | [Color](../skills/productive-ui/references/color.md) |
| Composition, density, responsive panes | [Layout](../skills/productive-ui/references/layout.md) |
| Selection, drafts, forms, recovery | [Interaction](../skills/productive-ui/references/interaction.md) |
| Feedback and transitions | [Motion](../skills/productive-ui/references/motion.md) |
| Tokens and consistent components | [Design systems](../skills/productive-ui/references/design-systems.md) |
| Web, desktop, iOS, Android, Wear OS | [Platforms](../skills/productive-ui/references/platforms.md) |
| Units, ranges, missing data, exports | [Charts](../skills/productive-ui/references/charts.md) |
| Flow, hierarchy, graph relationships | [Diagrams](../skills/productive-ui/references/diagrams.md) |
| Keyboard, names, contrast, enlargement | [Accessibility](../skills/productive-ui/references/accessibility.md) |
| Workflow exploration and regressions | [Review](../skills/productive-ui/references/review.md) |
| Workspace geometry and action counts | [Measurement](../skills/productive-ui/references/measure.md) |
| Fair generations and blind judging | [Evaluation](../skills/productive-ui/references/evaluation.md) |

For a skill comparison, use the [evaluation standard](evaluation-standard.md): declare the exact task and sources, retain every attempt, adjudicate evaluator failures, and compare at least three independent repetitions per arm. Publish feedback iterations under their actual conditions. Arena collects visual votes only for comparable candidates that pass task gates.
