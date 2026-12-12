# Three ordinary product briefs

[Coffee notes](https://susuky.github.io/productive-ui/apps/coffee-notes/) · [Release Queue](https://susuky.github.io/productive-ui/apps/release-queue/) · [MEND](https://susuky.github.io/productive-ui/apps/mend/) · [Matched comparisons](https://susuky.github.io/productive-ui/studies/current-input/)

Three plain-language requests cover a new product, an existing product and a continuation. Each entry retains its original task, first working source, input skill and recorded checks.

| Product | Useful work | Original request and input | Evidence |
| --- | --- | --- | --- |
| Coffee notes | Record a cup, compare tasting notes and keep a personal coffee notebook. | [Task](new-product/TASK.md) · [Registration](new-product/registration.json) · [Original input](new-product/input/productive-ui/) | [First-run record](new-product/evidence/run.json) |
| Release Queue | Filter releases, assign a colleague, save and correct the handoff. | [Task](existing-product/TASK.md) · [Registration](existing-product/registration.json) · [Original input](existing-product/input/productive-ui/) | [Four matched assignment journeys](existing-product/evidence/task-comparison.json) |
| MEND | Organize repair sessions and volunteers, reopen saved changes and undo mistakes. | [Task](continuation/TASK.md) · [Registration](continuation/registration.json) · [Original input](continuation/input/productive-ui/) | [Operated checks](continuation/evidence/after/verification.json) |

## Try a complete handoff

Open Release Queue, filter **Blocked**, select the intended releases and assign a colleague. Reload, use **Undo**, and inspect an unselected release. The current [continuity replay](../../../scripts/verify-work-continuity.mjs) checks the owner, selection, filter and exported rows on desktop and phone.

Coffee notes and MEND retain their original functional studies. Use the matched comparison to inspect the same input and viewport across the original and improved interfaces.

## Replay the original queue comparison

From the repository root:

~~~bash
node scripts/arena-evaluate-v08.mjs \
  --candidate docs/studies/current-input/existing-product/app \
  --id queue-v08-current-input-existing-replay \
  --metadata docs/studies/current-input/existing-product/evidence/common-evaluator-metadata.json
~~~

The unchanged queue-v1.4.5 evaluator records the first current-input result as [11 of 11 checks](../../arena/runs/queue-v08-current-input-existing-1.json). The [metadata](existing-product/evidence/common-evaluator-metadata.json) identifies that specific run.

## Research record

The [complete earlier study](https://github.com/susuky/productive-ui/blob/60e5c6de91e8c62ab65dd98683add82c7589935d/docs/studies/current-input/README.md) retains its original scores, independent verdicts, iteration comparisons and setup failures. The initial existing-product setup was stopped after task history exposed earlier reviews; a fresh context supplied its result. The coffee run's recorded late output exposure and all first failures remain in the original records.

[Exact setup](setup-attempts/existing-context-exposure.md) · [Original captures](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input)
