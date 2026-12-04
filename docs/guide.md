# Use Productive UI

[繁體中文](guide.zh-TW.md) · [Project](../README.md)

Tell your coding agent what you want to make or what feels awkward. Productive UI takes care of the visual direction, interaction decisions, implementation, and browser checks.

## Install

Run from your app's project directory with **Node.js 22.20 or later**:

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

Choose your agent in the installer. To choose Codex directly:

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui -a codex
```

For Claude Code use `-a claude-code`. See the installer's [supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) and [CLI documentation](https://github.com/vercel-labs/skills).

### Manual installation

Clone the source beside your project:

```bash
git clone --depth 1 --single-branch --branch skill https://github.com/susuky/productive-ui.git ../productive-ui-skill
```

Copy the complete `skills/productive-ui` directory to your agent's skill location.

| Agent | Project destination |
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

For Claude Code replace `.agents` with `.claude`. Keep the core, references, scripts, and agents directory together.

## Start with one sentence

Choose the example closest to your situation. Replace the product and goal with your own. For a substantial design, the agent examines relevant excellent interfaces, compares different directions, builds the result, and reviews it against that quality target. See the [quality-frontier method](../skills/productive-ui/references/quality-frontier.md).

### Make something new

```text
Use $productive-ui to build a site for my independent bookshop.
People should discover a book they like and keep a reading list.
Choose the design and make it work well on my phone.
```

The agent chooses a visual identity, builds the useful journey, and checks the result. Give it your logo, photos, writing, or brand requirements when you have them. Ordinary design choices belong to the agent.

### Improve an existing app

```text
Use $productive-ui to improve this app. I keep losing my place
when I find a document, edit it, and return to the list.
Make the whole experience feel finished.
```

The agent opens the app, follows the journey, and changes the relevant flow. It keeps useful conventions, saved work, and required features.

### Refine something already good

```text
Use $productive-ui on this product. I like its design.
Find a worthwhile improvement in the way I compare records,
make repeated edits, and return to my work. Implement it.
```

The agent investigates real use and adjacent states, chooses a concrete opportunity, and checks the gain. Its design should still feel like your product.

Your agent may also accept the name Productive UI or a skill picker. Use the selection method it supports.

## Useful follow-up requests

| What you want | Say |
|---|---|
| More character | “The structure works. Give it a visual identity that fits this content.” |
| Faster repeated work | “I do this twenty times a day. Make the repeated path easier.” |
| A complete pass | “Use every page and control, improve the experience, and replay the affected tasks.” |
| Better charts | “Help me understand what changed and open the relevant record.” |
| A design review | “Review this flow and show the most consequential problems with reproduction steps.” |
| Preserve a strong design | “Keep the identity. Improve the difficult states and interactions.” |

The agent reads the smallest relevant set of references. Art direction, mature-product refinement, and frontend engineering connect to typography, color, layout, interaction, motion, design systems, platforms, charts, diagrams, accessibility, review, measurement, and evaluation.

## What the agent should deliver

Open the result and do the thing you asked for. You should see a coherent visual direction, clear actions, useful content, and complete interactions. Ask it to keep going if a visible control stops at a mock outcome.

For an existing app, compare matching before/after states. The agent should explain the changes through their effect on your task: what is easier to recognize, what stays in place, what is saved, or which repeated actions disappear.

The handoff includes the working preview, implemented changes, and checks actually completed. A large release can link its technical details and regression results; the product's interface stays concise.

## Browser access

Give the agent the running app's URL or its normal start command. It should use the project's installed tools and browser environment. For native platform behavior, provide the relevant simulator or device. The implementation follows the framework and supported devices already in your project.

The skill checks the main task and relevant states: keyboard and touch, narrow and short viewports, long content, navigation and return, saving and reopening, and error recovery. It inspects visual quality after the interaction works and refines weak regions.

## Measure a specific improvement

Use the bundled functions in an existing browser test. Adjust the import to the installed skill directory; this example uses a Codex project installation:

```js
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';

const space = await page.evaluate(measureWorkspace, {
  workspace: '#editor', records: '[data-note]', text: '.document-text'
});
const audit = await page.evaluate(auditInterface, {
  root: '#app', minTextPx: 12, targetPx: 24
});
```

Choose a measurement that matches the change: visible records for a list, correct saved content for an editor, deliberate actions for repeated work, or observed response time for latency. Keep content, viewport, zoom, selection, and scroll equal. Follow the meter's reported geometric and hit-test methods and inspect its manual cases.

[Measurement](../skills/productive-ui/references/measure.md) · [Audit recipes](../skills/productive-ui/references/accessibility.md) · [Demo results](results.md) · [Product comparisons](cases/index.html)

## Compare skill-assisted generations

[Arena](arena/index.html) publishes its task, source, candidate files, and outcomes. Use the same model, task, starting code, tools, and budget across arms. Keep every attempt, including failures. Repeat independently before comparing distributions. Collect task clarity and visual preference separately on matched outputs.

See the [evaluation standard](evaluation-standard.md) and [protocol](../arena/protocol.md) for run metadata and contribution instructions.

## Update

Run the installer again for this skill:

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

For manual installations, pull the source and copy the updated complete skill directory to its existing location.
