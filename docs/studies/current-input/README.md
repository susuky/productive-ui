# Three ordinary product briefs

[Open the current products](https://susuky.github.io/productive-ui/studies/current-input/) · [Coffee notes](https://susuky.github.io/productive-ui/apps/coffee-notes/) · [Release queue](https://susuky.github.io/productive-ui/apps/release-queue/) · [MEND](https://susuky.github.io/productive-ui/apps/mend/)

## Early refinements

The [cold review of refinement 1](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-final-cold-11/final-review.md) scored coffee **91**, queue **89**, and MEND **92**. It selected Productive UI as a generalist default and accepted autonomous improvement within the operated scope. Its sole-skill and world-class verdicts were No.

Refinement 2 fixed the observed enlarged-header, pending-export, long-title and draft-discovery gaps. [Coffee and queue matched replay](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-2/README.md) retains 19 targeted checks and actual exports; [MEND replay](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mend-refinement-2/review.md) retains all 55 observations, five resolved exploratory assertions and no unresolved failure. The queue again passes the unchanged evaluator **11/11**. These are implementation observations; the frozen review remains attached to refinement 1.

The original apps, the initial **92 / 85 / 93** verdict and [refinement 1](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-1/README.md) stay available.

[Refinement 3](refinement-3-evidence/README.md) · [Refinement 4](refinement-4-evidence/README.md) · [Refinement 5](refinement-5-evidence/README.md)

## Original study

Three separate fresh builder contexts received the frozen shipping skill and a plain-language task: new product, existing product, and continuation. Each retained its original task, complete input, source, elapsed time, rendered alternatives, intervention history and exercised outcomes. Independent reviewers operate the products before reading the author reports.

This is a later generalization study. The original eleven-arm, three-attempt benchmark remains unchanged.

## Delivered products

| Starting point | Ordinary request | Actual elapsed time | Implemented gain |
|---|---|---:|---|
| [New product: 回甘](new-product/README.md) | Make a beautiful, phone-friendly coffee tasting journal; choose the design. | 1,597.510 s | Searchable beans and flavors, complete recipes, favorites, repeat-a-brew with a fresh tasting record, drafts, archive/Undo, actual export/import and offline use. |
| [Existing product: release queue](existing-product/README.md) | Make the daily release queue better looking and easier to use; preserve data and operations. | 1,520.456 s | Direct row assignment, contextual detail, saved drafts; 7 → 8 complete desktop records, 4 → 5 phone records. |
| [Continuation: MEND](continuation/README.md) | Find and implement a worthwhile improvement in a good volunteer planner; preserve entered work. | 953.936 s | Resolve the overlap and fill the resulting staffing gap in one transaction, with one Undo. |

The elapsed time covers implementation, verification, documentation and observed connector waits; the three builders ran independently. The new-product task has no previous product: its comparison is between two rendered compositions. Existing-product and continuation comparisons use the supplied baseline, identical entered data and matching viewports.

## Exercised outcomes

| Product | Builder replay | Additional evidence |
|---|---|---|
| 回甘 | [18 journey groups](new-product/evidence/journeys.json), no page errors | [Additional narrow/short, draft-failure and font-size checks](new-product/evidence/additional-checks.json). Original failed keyboard and Back probes are retained. |
| Release queue | [24 operation checks](existing-product/evidence/interaction-results.json), [6 finish checks](existing-product/evidence/final-check-results.json), no page errors | [Four matched assignment replays](existing-product/evidence/task-comparison.json); desktop 3 → 1 and phone 4 → 1 semantic control operations. Selecting a native option counts as one value change. |
| MEND | [23 operation checks](continuation/evidence/after/verification.json), no page errors | One saved change, reload, one Undo and reload preserve all six sessions and the original history exactly. Actual CSV/HTML exports and four short/narrow failed-write/retry states are retained. |

The coordinating agent also ran the **unmodified queue-v1.4.5 evaluator** on the new release queue: **11/11 passed**, with no application errors. This is the same evaluator used for the original eleven-arm comparison, recorded as a later current-input result with its own elapsed time. [Raw report](../../arena/runs/queue-v08-current-input-existing-1.json) · [Metadata](existing-product/evidence/common-evaluator-metadata.json).

Reproduce from the repository root:

~~~bash
node scripts/arena-evaluate-v08.mjs \
  --candidate docs/studies/current-input/existing-product/app \
  --id queue-v08-current-input-existing-replay \
  --metadata docs/studies/current-input/existing-product/evidence/common-evaluator-metadata.json
~~~

Operation checks and visual judgments have separate records. [Independent review ledger](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/README.md).

## Exact tasks and inputs

- [New-product task](new-product/TASK.md), [registration](new-product/registration.json), [input](new-product/input/productive-ui/), [run history](new-product/evidence/run.json).
- [Existing-product task](existing-product/TASK.md), [registration](existing-product/registration.json), [input](existing-product/input/productive-ui/), [run history](existing-product/evidence/run.json).
- [Continuation task](continuation/TASK.md), [registration](continuation/registration.json), [input](continuation/input/productive-ui/), [run history](continuation/evidence/run-record.json).

Each input directory contains the complete shipping skill copied before its builder started. Run records list the files actually read. Builders received no prior diagnosis, preferred score or design intervention.

## Setup and exposure history

The first existing-product setup encountered a rejected absolute working-directory argument. Its subsequent task-status response exposed earlier review summaries before any implementation began. That setup was stopped and retained; a new context completed the product. [Exact setup record, 105.719 s](setup-attempts/existing-context-exposure.md).

The coffee builder, recovering a transport response without a process identifier, incidentally read another worker's test stdout after all app changes were complete. It stopped that read, reported the event and recorded the timing and scope. No other implementation or review file was opened. [Run record](new-product/evidence/run.json).

The continuation builder ran the repository-required checker, whose warnings named unrelated frozen submissions. It did not open those files. [Checker observation](continuation/evidence/run-record.json).

Operational messages addressed server reuse, output ownership and recovery of the same durable execution. They supplied no design diagnosis. Every original baseline, task, registration, failed attempt and first output remains available.

[Original study captures](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input) follow the paths recorded in the replay logs.
