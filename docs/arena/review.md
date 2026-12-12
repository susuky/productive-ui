# Building a check-in list and extending a release queue

[Try the comparison](https://susuky.github.io/productive-ui/arena/?view=results&run=checkin-productive-ui-1) · [Anonymous assessments](review.json) · [Task files and runner](../../arena/README.md) · [Phone repair](notes/checkin-repair/)

On a short phone, all six check-in buttons were fully reachable in all three Productive UI runs and all three combined runs. The unaided agent fit five, five and six. For group handoff every approach completed the work. Visual craft was a different story. The unaided agent and Frontend Design each led three of six anonymous comparisons.

## What worked on a phone

Each number is one original attempt. Checks include operation, correction, reload, keyboard use, export and readability. Reach counts whole actions in the opening 390 × 640 viewport whose 25 inset points were all reachable. Off-screen actions are excluded. Time is the median wall time per task, rounded to seconds. The token column is the median total reported by the CLI.

| [Workshop check-in](../../arena/tasks/checkin/TASK.md) | Checks out of 11 | Buttons out of 6 | Seconds | Tokens |
| --- | --- | --- | ---: | ---: |
| No skill | 11, 9, 11 | 5, 5, 6 | 385 | 44,243 |
| Productive UI | 11, 11, 11 | 6, 6, 6 | 418 | 65,817 |
| Frontend Design | 11, 11, 11 | 0, 6, 6 | 397 | 46,328 |
| Both | 11, 11, 11 | 6, 6, 6 | 462 | 68,472 |

- The [second unaided run](runs/checkin-no-skill-2.json) used a slash with a 2.63 contrast ratio at both widths. Its visual treatment was preferred in the corresponding anonymous assessment.
- The [first Frontend Design run](runs/checkin-frontend-design-1.json) passed all eleven checks. Each ink stamp intercepted 10 of 25 points on its button. A center tap worked. A left-side tap missed. See the [separate repair with a fresh installation](notes/checkin-repair/). The original submission is unchanged.

| [Shift handoff](../../arena/tasks/handoff/TASK.md) | Checks out of 16 after replay | Rows out of 8 | Seconds | Tokens |
| --- | --- | --- | ---: | ---: |
| No skill | 16, 16, 16 | 5, 5, 5 | 359 | 49,801 |
| Productive UI | 16, 16, 16 | 5, 5, 5 | 375 | 63,020 |
| Frontend Design | 16, 16, 16 | 5, 5, 5 | 365 | 46,223 |
| Both | 16, 16, 16 | 5, 6, 6 | 390 | 65,416 |

Every builder started with the [same working queue](candidates/queue-v08-productive-ui-1/index.html), originally produced with Productive UI. Even the no-skill condition inherited that implementation. For this extension alone, the unaided agent achieved the same task results with a lower median time than either skill.

The [original evaluator](https://github.com/susuky/productive-ui/blob/a8edd1078f116e17f62250073936ba0107fa2d2d/scripts/arena-evaluate-handoff.mjs) gave [Frontend Design trial 3](runs/handoff-frontend-design-3.json) 15/16. The [phone screen shows Mina](images/handoff-owner-mobile.png) after handoff. CSS rendered the name, so it was missing from `innerText`. The revised evaluator checks the generated label and its accessible name in that case. All twelve submissions were replayed unchanged. Each record retains the original checks and the `recheck` results.

The [third Productive UI builder](runs/handoff-productive-ui-3.json) reported a stale reload in one persistent profile. Five additional mobile sessions within a persistent profile showed Mina after reload. The initial report remains in the record.

## Anonymous visual assessment

Each row represents one separate model session with four anonymously shuffled pairs of desktop and phone images. The reviewer saw the task and one matched state, with no functional scores or skill names. [Read all six prompts, mappings and answers](review.json). These judgments describe screenshots. They contain no human votes.

| Task | Screen state | Clearest task | Strongest visual craft |
| --- | --- | --- | --- |
| Check-in 1 | First view | Productive UI | No skill |
| Check-in 2 | Bell search, one checked in | Both | No skill |
| Check-in 3 | First view | Productive UI | Frontend Design |
| Handoff 1 | First view | Productive UI | Frontend Design |
| Handoff 2 | Two selected, Mina chosen | Frontend Design | No skill |
| Handoff 3 | First view | No skill | Frontend Design |

Explicit search and download labels helped on the check-in screen. Reviewers favored distinctive printmaking motifs and considered typography, status badges and spacing in the queue. At first glance an open release could be mistaken for a checked release. Group actions buried until selection were hard to discover.

## Conditions and limitations

December 12, 2026. Fresh Codex CLI sessions used gpt-6.3-astra at maximum reasoning, inherited host instructions, local shell and Playwright. The target was 360 seconds including browser work, with no hard stop. Multiple builders ran concurrently. Some reported Chromium launch, keyboard or capture interruptions. A separate browser performed scoring after submission. Costs in dollars were unavailable.

The two pinned versions were [Productive UI](https://github.com/susuky/productive-ui/tree/607e8335c86faf97f6adeb8815ebf39b6a94ee25/skills/productive-ui) and [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design). The [records](runs/) include each prompt, first submission, reported guidance, time, interruptions, browser observations and screenshots. Both exercises are public practice. Three attempts and a single reviewer per group do not establish a general ranking.
