# Release-to-release review

Productive UI is a skill for work interfaces. This review applies it to its own **previously published v0.1.0** landing page and inbox. The baseline is the released Git tag; the candidate is the published v0.2.0 tag. Both use the same synthetic conversations, viewport and task.

## Findings

| Priority | Observed issue in v0.1.0 | Fix |
|---|---|---|
| High | Search filters the list while the thread still displays a different customer | Select a matching item or clear the detail |
| High | An archived conversation still shows a reply composer | Require restore before replying |
| High | Restoring a waiting conversation marks it open | Preserve its original status |
| High | The install command is below the initial viewport | Put it beside the value proposition |
| Medium | Status chips, an archive button and a dropdown overlap in purpose | Keep a single status selector in the improved layout |
| Medium | The app and host demo navigation can disagree | Keep both controls in sync |
| Medium | Narrow layouts hide the document outline | Expose the existing outline from the editing toolbar |
| Medium | CI checks syntax without exercising workflows | Run browser tests in CI |

## Measured release comparison

The case runner tests both versions at 1440 × 900 and captures the actual viewport. [Raw results](release-review.json).

| Metric | v0.1.0 | v0.2.0 |
|---|---:|---:|
| Install command top (px) | 1845 | 177 |
| Install fully above fold | No | Yes |
| Inbox workspace height (px) | 789 | 838 |
| Fully visible conversations | 7 | 8 |
| Visible status controls | 5 | 1 |
| Search selects matching conversation | No | Yes |
| Archived conversation is read-only | No | Yes |
| Restore retains waiting status | No | Yes |

| v0.1.0 | v0.2.0 |
|---|---|
| ![Original published homepage](assets/review-site-before.png) | ![v0.2.0 homepage](assets/review-site-after.png) |
| ![Original improved inbox layout](assets/review-inbox-before.png) | ![v0.2.0 improved inbox layout](assets/review-inbox-after.png) |

## Reproduce

Use a separate clone checked out at v0.2.0 to reproduce these historical numbers:

```bash
git switch --detach v0.2.0
npm install --ignore-scripts --package-lock=false
git fetch origin tag v0.1.0
mkdir -p .artifacts/v02-before/repo
git archive v0.1.0 docs | tar -x -C .artifacts/v02-before/repo
node scripts/review-release.mjs
```

Use `BROWSER_CHANNEL=chromium` after installing Playwright Chromium, or use installed Chrome. The case runner starts a local server, captures the screenshots, replays the search and archive flows, and records the measured outcomes.

## Other evidence

The existing three comparison demos are designed examples. This case uses two actual published-product versions. The [product studies](cases/index.html) add existing-product improvements with recorded visual reviews, and [Arena](arena.md) records independent candidate generation. For contributed cases, use real tasks and a shareable fixture; publish the before state, prompt, code change, test, and outcome.

[Contribute a case](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml) · [Demo results](results.md)
