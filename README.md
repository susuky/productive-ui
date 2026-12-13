# Productive UI

**Productive UI by [susuky](https://github.com/susuky/productive-ui) is an open-source UI/UX design and frontend engineering skill for Codex, Claude Code and Cursor.** Describe what someone needs to do. Your agent chooses a layout, builds the interaction and checks the result on desktop and phone.

[The work](https://susuky.github.io/productive-ui/work/) · [Arena](https://susuky.github.io/productive-ui/arena/) · [How it works](https://susuky.github.io/productive-ui/ui-design-skill/) · [繁體中文](README.zh-TW.md)

## Install

Open a terminal in your project folder. With Node.js 22.20 or later, paste the following command. The Skills CLI installs directly from [susuky/productive-ui](https://github.com/susuky/productive-ui/tree/skill).

```bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

Choose your agent in the installer. The lightweight `skill` branch contains the [complete package](skills/productive-ui/). The examples and benchmark live on `main`. [Installation guide](https://susuky.github.io/productive-ui/install/).

Open the project in your coding agent. In its chat, describe the work you need to finish.

> Use productive-ui to build a proposal tool for my freelance projects. I need to edit the scope and prices, keep separate proposals, and send a clear printable version to a client. Make it work on my phone too.

For an existing product, a short description of the problem is enough.

> Use productive-ui. At the end of my shift I hand several releases to one teammate. I want to do that in one go and undo it if I pick the wrong person. Keep my current filters.

## Try the work

Open the [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/), find **REL-107 — Billing worker retry**, and assign it to **Mina**. Reload to check the saved owner. Archive it, then use **Undo** to bring it back. The [original task](arena/tasks/queue/TASK.md) and [same-task comparison](https://susuky.github.io/productive-ui/arena/?view=results&run=queue-v08-productive-ui-1) let you inspect the brief, first attempts and measured outcomes.

In the inbox comparison recorded on December 5, 2026 at 1440 × 900, the number of fully visible conversations rose from **3 to 7**. Compare the [original inbox](docs/reviews/v08/release-checks/home-23/measurement/inbox-before.jpg) with the [redesign](docs/reviews/v08/release-checks/home-23/measurement/inbox-after.jpg) or inspect the [measurements](docs/reviews/v08/release-checks/home-23/measurement/measurements.json).

| Product | What you can do | Entry |
| --- | --- | --- |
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

- Turns the person's task into a complete working object and a clear next action.
- Chooses a visual direction using relevant craft and behavior references; compares materially different compositions for substantial design work.
- Implements responsive layouts, meaningful interactions, readable content and accessible controls.
- Preserves original records, drafts, history and working actions while improving existing software.
- Operates the real journey, checks desktop and phone layouts, and uses independent review for substantial work.

The [skill package](skills/productive-ui/SKILL.md) routes into focused references for typography, layout, interaction, frontend engineering, charts, diagrams, components and platform work. Ordinary design decisions belong to the agent.

## Compare UI/UX skills in Arena

[Arena](https://susuky.github.io/productive-ui/arena/) combines a source-backed skills directory with dated trial results and blind comparisons. Inspect each task, exact skill revision, model/tool conditions, functional outcomes, failures and screenshots.

The [fourth 36-build transfer study](https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html) tested calibration, event check-in and a Leaflet venue map. The candidate won **8/9 visual comparisons against Oil UI** and **6/9 overall comparisons against the release**, with all four conditions passing **108/108 core checks**. Against the release, visual preference was **2/9**. An independent review accepted the candidate within this study. The separate [complete editor extension study](https://susuky.github.io/productive-ui/arena/mature-extension-study.html) passed 144/144 core checks but won only 1/3 overall comparisons against the release, below its 2/3 requirement. The candidate remains unreleased; a new candidate is under study. [Original judgments, failures and independent replay](arena/transfer-fourth/).

The [second 36-build transfer study](https://susuky.github.io/productive-ui/arena/transfer-second-study.html) tested swim-meet seeding, label editing and Graphviz reading notes. Its candidate won **7/9 visual comparisons against Oil UI** and **6/9 overall comparisons against the release**, with **98/108 versus 94/108** functional passes. It was **not adopted**: readable phone handoffs fell from 3/3 to 1/3 in the graph task. [Independent decision and original evidence](arena/transfer-second/).

The [third 36-build study](arena/transfer-third/) covered meal planning, room handoff and JSON field notes. The candidate won **6/9 visual comparisons against Oil UI** and **3/9 overall comparisons against the release**; both passed **108/108 fixed core checks**. The independent review retained the current release. [Follow-up touch experiments](arena/transfer-third/follow-up/report.zh-TW.md) reproduced a JSON field-name change during rapid retries in two candidate builds, with original downloads and a replay.

The [36-build skill transfer study](https://susuky.github.io/productive-ui/arena/transfer-study.html) compared the released skill, a candidate, Oil UI and no skill on dilution planning, ceramic inventory and a Markdown editor extension. The candidate won **6/9 visual comparisons against Oil UI**, **1/9 against the release** and **4/9 against no skill**. It was **not adopted**. Candidate and release each passed 101/102 fixed checks; first submissions and export failures remain available. [Recompute the original judgments](arena/transfer-cohort/).

The [three-domain comparison](https://susuky.github.io/productive-ui/arena/fourth-study.html) covers a table-tennis scoreboard, bakery pickups and an extension of Nayuki’s QR generator. With gpt-6.3-astra/max and matched conditions, three fresh agent reviewers preferred Productive UI in **7 of 9 visual comparisons** and **8 of 9 task-ease comparisons** against Anthropic Frontend Design. Inspect all eighteen first submissions, original checks, saved anonymous judgments and earlier cohorts in the study.

The [unfamiliar-domain study](https://susuky.github.io/productive-ui/arena/domain-study.html) follows fresh agents building a seed library, improving an invoice register and extending AudioMass. Inspect original submissions, operated task checks and anonymous design judgments under the same model and tool conditions. A separate [confirmation](https://susuky.github.io/productive-ui/arena/confirmation-study.html) covers an observing plan, a specimen catalog and the real SvgPathEditor after the working-state guidance revision.

Try [building a workshop check-in list](https://susuky.github.io/productive-ui/arena/?view=results&run=checkin-productive-ui-1) or [adding a group handoff to a working queue](https://susuky.github.io/productive-ui/arena/?view=results&run=handoff-productive-ui-1). [Compare the four approaches](docs/arena/review.md) across three attempts per task, including the unaided agent and both skills together.

In the [December 4 release queue comparison](https://susuky.github.io/productive-ui/compare/), Productive UI passed 11 of 11 checks in each of three runs. The same agent without a skill passed 8, 9 and 8. [Inspect all attempts](docs/arena/v08/results.json), compare [screenshots blind](https://susuky.github.io/productive-ui/arena/?view=blind) or [run the task](arena/).

See how [AI Discoverability measures Productive UI](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/discovery) with public search queries and bilingual recommendation prompts.

## Develop and contribute

Serve the static site with `npm run serve`. Run focused checks for the changed surface, `python3 scripts/check.py`, and `npm run check:local` for a release candidate. See [AGENTS.md](AGENTS.md) for data preservation, rendered checks and cleanup.

Keep source, a working example and the evidence needed to replay it. Put temporary builds and browser output in `.artifacts/` and remove them after use. Current product documentation stays concise; [earlier detailed records](https://github.com/susuky/productive-ui/tree/ee8967a6d3bfac8c8fdd146d700008b694d76a6a) remain in Git history.

[MIT license](LICENSE) · [Sources and influences](docs/sources.md)
