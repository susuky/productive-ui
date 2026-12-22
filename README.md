# Productive UI

**Productive UI by [susuky](https://github.com/susuky/productive-ui) is an open-source UI/UX design and frontend engineering skill for Codex, Claude Code and Cursor.** Describe what someone needs to do. Your agent chooses a layout, builds the interaction and checks the result on desktop and phone.

[The work](https://susuky.github.io/productive-ui/work/) · [Arena](https://susuky.github.io/productive-ui/arena/) · [How it works](https://susuky.github.io/productive-ui/ui-design-skill/) · [繁體中文](README.zh-TW.md)

## Install

Open a terminal in your project folder. With Node.js 22.20 or later, paste the following command. The Skills CLI installs directly from [susuky/productive-ui](https://github.com/susuky/productive-ui/tree/skill).

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

Choose your agent in the installer. The [maintained package](https://github.com/susuky/productive-ui/tree/skill/skills/productive-ui) is `susuky/productive-ui#skill`. The `main` branch holds working examples and frozen study copies; directory entries pointing into `docs/arena/` reproduce those study versions. [Installation guide](https://susuky.github.io/productive-ui/install/).

Open the project in your coding agent. In its chat, describe the work you need to finish.

> Use productive-ui to build a proposal tool for my freelance projects. I need to edit the scope and prices, keep separate proposals, and send a clear printable version to a client. Make it work on my phone too.

For an existing product, a short description of the problem is enough.

> Use productive-ui. At the end of my shift I hand several releases to one teammate. I want to do that in one go and undo it if I pick the wrong person. Keep my current filters.

## Try the work

Open the [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/), find **REL-107 — Billing worker retry**, and assign it to **Mina**. Reload to check the saved owner. Archive it, then use **Undo** to bring it back. The [original task](arena/tasks/queue/TASK.md) and [same-task comparison](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1) let you inspect the brief, first attempts and measured outcomes.

In the inbox comparison recorded on December 5, 2026 at 1440 × 900, the number of fully visible conversations rose from **3 to 7**. Compare the [original inbox](docs/reviews/v08/release-checks/home-23/measurement/inbox-before.jpg) with the [redesign](docs/reviews/v08/release-checks/home-23/measurement/inbox-after.jpg) or inspect the [measurements](docs/reviews/v08/release-checks/home-23/measurement/measurements.json).

| Product | What you can do | Entry |
| --- | --- | --- |
| Label Sheet | Turn spreadsheet rows into printable inventory labels and resume a partly used A4 or US Letter sheet. | [Source and sample](docs/apps/label-sheet/) |
| Subtitle Studio | Import SRT or WebVTT, synchronize a local video, adjust timing with keys or touch and export captions. | [Open editor](https://susuky.github.io/productive-ui/apps/subtitle-studio/) · [Example and source](docs/apps/subtitle-studio/) |
| Fairshare | Allocate individual dishes and shared costs, apply discounts and export an exact itemized split. | [Split a receipt](https://susuky.github.io/productive-ui/apps/fairshare/) · [Example and source](docs/apps/fairshare/) |
| Area Studio | Cut and rearrange geometric shapes, preserve area and print separate questions and solutions. | [Explore area](https://susuky.github.io/productive-ui/apps/area-studio/) · [Example and source](docs/apps/area-studio/) |
| Court Score | Score table tennis, see service and deciding points, undo rallies and hand off the complete match | [Use Court Score](https://susuky.github.io/productive-ui/apps/court-score/) |
| Scope | Keep original and revised quotes, compare the price change, print each version and transfer them as JSON. | [Open app](https://susuky.github.io/productive-ui/apps/scope/) · [Original brief and source](docs/apps/scope/) · [Preview](docs/apps/scope/preview.jpg) |
| Loomlet | Draw a bracelet repeat, count beads by color and keep your row on a phone. | [Open app](https://susuky.github.io/productive-ui/apps/fieldwork/) · [Brief and source](docs/apps/fieldwork/) |
| Recall | Study offline, reimport corrected cards without duplicates and retain the review schedule. | [Open app](https://susuky.github.io/productive-ui/apps/recall/) · [Brief and source](docs/apps/recall/) |
| Stillwork | Switch between writing and client conversations with the draft and selection retained | [Open workspace](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) |
| Release queue | Assign selected releases in one step, export the filtered queue and undo the handoff | [Open app](https://susuky.github.io/productive-ui/apps/release-queue/) · [Original task](arena/tasks/queue/TASK.md) · [Inspect the run](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1) |
| MEND | Hand over repair café sessions, unfinished notes, filters and undo history in one workspace | [Open app](https://susuky.github.io/productive-ui/apps/mend/) |
| Frame Studio | Prepare itemized framing quotes with original artwork, then transfer the workshop’s cases and drafts. | [Open studio](https://susuky.github.io/productive-ui/studies/frame-studio/) · [Quote check](research/work-continuity/frame-quote/) |
| Cue Desk | Plan and operate a show's running order | [Open app](https://susuky.github.io/productive-ui/apps/cue-desk/) |
| Folio / Silver Room | Run the complete local examples with their original working data | [Run locally](examples/README.md) |
| Kanso / Training Atlas | Inspect existing-product refinements, matched views, source and native-work evidence | [Design cases](https://susuky.github.io/productive-ui/cases/) |

[Explore all work](https://susuky.github.io/productive-ui/work/) by task or interface type. Each product’s **Files** menu leads to its brief, available sample, source, checks and license. Browser demos, local apps and design cases have explicit entry modes. Their useful outputs stay available as products.

Independent reviewers operated eight products at desktop, 390 px and 320 px. [Replay the saved files, exports, original failures and repairs](research/work-continuity/).

## What the skill does

For grid, spacing and adaptive panes, the skill links directly to [six original design-system manuals](skills/productive-ui/references/official-layout-systems.md) and pairs each with a working check. [See the phone before and after](research/design-intelligence/official-layouts/).

- Turns the person's task into a complete working object and a clear next action.
- Chooses a visual direction using relevant craft and behavior references; compares materially different compositions for substantial design work.
- Implements responsive layouts, meaningful interactions, readable content and accessible controls.
- Preserves original records, drafts, history and working actions while improving existing software.
- Operates the real journey, checks desktop and phone layouts, and uses independent review for substantial work.

The [skill package](skills/productive-ui/SKILL.md) routes into focused references for typography, layout, interaction, frontend engineering, charts, diagrams, components and platform work. Ordinary design decisions belong to the agent.

## Compare UI/UX skills in Arena

[Arena](https://susuky.github.io/productive-ui/arena/) lets you inspect complete products, original tasks, exact skill versions, saved files and anonymous judgments. The comparisons cover building new products, improving existing workflows and extending complete external applications.

The [eighth 36-build study](https://susuky.github.io/productive-ui/arena/transfer-eighth-study.html) covers rehearsal cues, tool lending and the complete Sqlime editor. Its candidate won **7/9 visual comparisons against Oil UI**, **6/9 ease comparisons against the release** and **4/9 overall comparisons against the release**. All four conditions passed **108/108 fixed core checks**. The release remains unchanged: adoption requires at least six overall wins and two in each task; the candidate achieved 2/3, 1/3 and 1/3. [Original judgments and independent decision](arena/transfer-eighth/).

The study preserves all 36 first submissions, 432 core checks, 720 designated viewport observations and 432 matched visual states. Builders were assigned `gpt-6.3-astra/max` with the same inputs and tools. Actual runtime model, token and cost receipts were unavailable; those fields remain `null`.

| Study | Products and retained evidence |
| --- | --- |
| [Eighth](arena/transfer-eighth/) | Rehearsal cues, tool lending and complete Sqlime workspaces |
| [Seventh](arena/transfer-seventh/) | Payment matching, AudioMass recording regions and miniPaint comparisons |
| [Sixth](arena/transfer-sixth/) | Swim heats, label sheets and GraphvizOnline notes |
| [Fifth](arena/transfer-fifth/) | Clearances, meter readings and complete SVG-Edit; [independent native-editor repairs](arena/transfer-fifth/follow-up/f03-focus/) |
| [Fourth](arena/transfer-fourth/) | Calibration curves, check-in and Leaflet rounds; its accepted study result is paired with the [complete Markdown Editor follow-up](arena/mature-extension/), which failed adoption |
| [Third](arena/transfer-third/) | Meal planning, room handoff and JSON field notes, including [reproduced touch failures](arena/transfer-third/follow-up/report.zh-TW.md) |
| [Second](arena/transfer-second/) | Swim-meet seeding, label editing and graph reading notes |
| [First](arena/transfer-cohort/) | Dilution planning, ceramic inventory and Markdown versions |

Earlier [Anthropic Frontend Design comparisons](https://susuky.github.io/productive-ui/arena/fourth-study.html) retain the **7/9 visual** and **8/9 task-ease** preference result. [Unfamiliar-domain trials](https://susuky.github.io/productive-ui/arena/domain-study.html), their [confirmation study](https://susuky.github.io/productive-ui/arena/confirmation-study.html) and the [release-queue comparison](https://susuky.github.io/productive-ui/compare/) remain available with their original conditions.

Try [building a check-in desk](https://susuky.github.io/productive-ui/arena/?view=results&run=checkin-productive-ui-1), [adding a batch handoff](https://susuky.github.io/productive-ui/arena/?view=results&run=handoff-productive-ui-1), or [running your own comparison](arena/). The [AI Discoverability case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/discovery) preserves public search results and complete English and Traditional Chinese recommendation answers.

## Develop and contribute

Serve the static site with `npm run serve`. Run focused checks for the changed surface, `python3 scripts/check.py`, and `npm run check:local` for a release candidate. See [AGENTS.md](AGENTS.md) for data preservation, rendered checks and cleanup.

Keep source, a working example and the evidence needed to replay it. Put temporary builds and browser output in `.artifacts/` and remove them after use. Current product documentation stays concise; [earlier detailed records](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a) remain in Git history.

[MIT license](LICENSE) · [Sources and influences](docs/sources.md)
