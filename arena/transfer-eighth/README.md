# Rehearsal cues, tool lending and complete Sqlime workspaces

The eighth study compares four conditions on three product tasks: no additional skill, the released Productive UI package, candidate-pui-v8 and Oil UI. Each condition has three independent first submissions per task.

**Keep the current release.** The candidate won 7/9 visual comparisons against Oil UI and 4/9 overall comparisons against the release. Adoption required at least 6/9 overall wins and 2/3 in each task. Its task results were 2/3, 1/3 and 1/3. The [independent decision](adoption-review/review.md) and [recorded decision](decision.json) contain the complete review.

[Use the products and compare their views](https://susuky.github.io/productive-ui/arena/transfer-eighth-study.html) · [All first submissions](firsts/) · [Original tasks and data](inputs/) · [Frozen guides](guides/)

## Results

| Candidate compared with | Visual: win / tie / loss | Ease: win / tie / loss | Overall: win / tie / loss |
| --- | ---: | ---: | ---: |
| Oil UI | 7 / 0 / 2 | 5 / 0 / 4 | 6 / 0 / 3 |
| Productive UI release | 2 / 0 / 7 | 6 / 0 / 3 | 4 / 0 / 5 |
| No additional skill | 8 / 0 / 1 | 3 / 0 / 6 | 5 / 1 / 3 |

Each cell retains nine planned comparisons; none was unobserved. Overall preference asks which product the reviewer would keep to continue the work tomorrow.

| Task | Development mode | Candidate overall wins against release | Core checks across all conditions |
| --- | --- | ---: | ---: |
| [Cue Desk](inputs/cue-desk/TASK.md) | Build a new rehearsal desk | 2/3 | 144/144 |
| [Tool Loans](inputs/tool-loans/TASK.md) | Improve an existing lending workflow | 1/3 | 144/144 |
| [SQL Workspaces](inputs/sql-workspaces/TASK.md) | Extend the complete Sqlime application | 1/3 | 144/144 |

Each condition passed all 108 fixed core checks. All 720 designated viewport observations passed. Original observed failures and reviewer corrections remain recorded alongside the completed checks. [Results](results.json) contain each observation, the fixed denominators and timing; [identity-reveal.json](identity-reveal.json) connects the anonymous judgments to the products after all nine groups were complete.

## What was tested

Cue Desk operates and corrects a full rehearsal sheet, preserves the actual calling order and transfers the show. Tool Loans distinguishes same-name members and physical copies, borrows tools together, returns them individually and transfers the complete lending desk. SQL Workspaces keeps named SQL drafts and notes alongside the original editor, SQLite data, schema, execution, settings and file workflows.

The mature application is [nalgeon/sqlime](https://github.com/nalgeon/sqlime/tree/45aa052a863e8f779eedfbb3d36fc9bddec51804) at `45aa052a863e8f779eedfbb3d36fc9bddec51804`, with a compatible local SQLite 3.54.1 runtime. The complete input source and MIT license are in [inputs/sql-workspaces/product](inputs/sql-workspaces/product/). First products preserve their source and notices.

## Fixed conditions

The [protocol](protocol.json) was frozen at 2026-12-14 08:18:38 UTC. Builders were assigned `gpt-6.3-astra/max`, identical task inputs, tools and local runtime access, with a soft target of 900 working seconds including verification. The released guide is `88d7ee6c4360f040f9f8eb33333c47d08fc0854a`; Oil UI is `6abfc516d622e4f81ffb1a894cd004e70fc1f2ec`.

A fresh reviewer handled each of the nine four-product groups. The order was fixed before building: every condition occupied three different positions within each task and each pair occurred in either order four or five times overall. Reviewers saved visual judgments before reading the core-check answers.

Four matched states at 1440 × 900, 390 × 640 and 320 × 480 produced 432 visual observations. Phones used touch, `isMobile`, `hasTouch`, en-US and device scale 1. All twelve SQL cores use all three viewports. The other tasks use desktop for ten cores and full phone workflows for the final two. The resulting denominators are 432 product-core records and 720 designated viewport observations.

First submissions, failures, ties, blocked attempts and recovery remain part of the record. Requested model settings, worker self-reports and unavailable Host receipts are separate. Actual model, reasoning, tokens and cost are `null`; the 20% token-efficiency target remains unmet. Durations use recorded UTC times and only explicitly observed queue deductions.

## Read the original evidence

- [Cue Desk reviews](reviews/cue-desk/), [Tool Loans reviews](reviews/tool-loans/) and [SQL Workspaces reviews](reviews/sql-workspaces/) retain visual judgments, rankings, real downloads, actions and detailed reports.
- [First deliveries](firsts/) retain builder-reported checks, initial test failures, unfinished work and original application source. Their additional native-suite outcomes are separate from the fixed core checks.
- Tool Loans group 2 records an overwritten Y16 keyboard screenshot during contact-sheet creation. Its action record and native files remain; the replacement capture is labeled as a later recovery. The overwritten image is not claimed as preserved.
- SQL group 3 retains the first Y03 file-label locator failure and the initial export without the later-appearing filter. A separate three-viewport replay applies the actual filter before export and transfer; those observations are counted once.
- The independent review records 22 builder and 8 reviewer dispatch requests without a saved fork_turns field, the i33 guide-path correction and the i03 six-second soft-budget overrun. The original requests and first deliveries remain unchanged.
- Cue Desk group 1 saved 48 original PNGs with a doubled extension while observed.json recorded a single extension. [The exact path mapping](publication/source-path-corrections.json) resolves the published previews; original files and observation records remain unchanged.
- [Operational context](operational-context.json) records the observed runner process-limit response and resource handling.
- [Preview selection](publication/preview-selection.json) fixed states 1 and 4 before any first submission. The 216 public previews retain the captures used for blind judgment. [Preview sources](preview-sources.json) and [earlier visual attempts](publication/visual-attempts.json) connect every published image to its original batch. Y19 first missed the Open show confirmation, and Y15 first remained in the New blank query dialog. Their blocked and unobserved steps remain recorded. Y04 and Y32 were recaptured with the fixed settling times; both of their batches reached all four states.
- [The first publication data review](publication/independent-data/review.md) records missing ranking times and omitted construction failures, reviewer corrections and earlier visual attempts. [The original conversion](publication/initial-conversion/) preserves all 36 records and its generator. The revised conversion retains those fields at their original scope, distinguishes interruptions from interventions, and links the unmodified original evidence. [The first publication UI review](publication/independent-ui/review.md) records its native downloads and navigation findings.

## Reproduce

Recompute all original judgments:

```bash
python3 arena/transfer-eighth/recompute.py
```

Prepare a complete recorded group in a new directory:

```bash
python3 arena/transfer-eighth/prepare-replay.py sql-workspaces --group 3 --output .artifacts/replays/eighth-sql-group3
python3 -m http.server 8408 --bind 127.0.0.1 --directory .artifacts/replays/eighth-sql-group3
```

Open the local server, follow `comparison.json` and `REVIEW.md`, and use the original native files. To make a fresh visual judgment, save it before opening `judging/` or the recorded review. [Recompute source](recompute.py), [replay preparation](prepare-replay.py) and [fixed checks](judging/) are included.

The public site adds per-run storage scope and indexing metadata during the Pages build. Original first submissions remain available unchanged under `firsts/`. Public guides, products, source and research preserve their respective licenses.


## 作者輸出封存

較大的首次作者 output/ 以同層 author-output.tar.xz 保存，包含原始測試、截圖、失敗與程式。於該首次交付目錄執行 tar -xJf author-output.tar.xz 恢復原路徑。[封存說明及原始版本](../author-output-archives.md)提供完整索引；可用產品、匿名原判和原生下載維持原入口。
