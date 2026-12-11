# Release31: new independent generation and evaluator replay

The original benchmark remains frozen: 33 attempts, 30 completed outputs, three Stitch dependency-unavailable attempts, and the original visual fifth-of-ten Productive UI judgment.

This round registers three new independent generations using original queue fixture 1796f28:arena/tasks/queue and skill revision fbec87bf7e948d0ff5e56096bc2ee65bc8096c16. See [registration](registration.json), individual prompts and generation records. The host supplies GPT-6 Astra Pro without an override. The 360-second budget is a target; observed duration is recorded. Token usage and cost remain null. Each agent receives a fresh conversation, assigned task and frozen skill. The ll1 bootstrap automatically exposes root AGENTS.md and Git status metadata; the generation record retains this exposure.

## First new trial

| Output | Functional result | Evidence |
|---|---:|---|
| First delivery, original evaluator v1.4.5 | 9/11 | [Original report](../runs/queue-release31-productive-ui-1.json) |
| Same unchanged output, corrected evaluator v1.4.6 | 10/11 | [Replay](../runs/queue-release31-productive-ui-1-eval146.json) |
| Separate feedback-informed search/detail repair | 11/11 | [Followup](../runs/queue-release31-productive-ui-1-followup.json) |

First generation took 362.155 seconds. The original tester searched for exact button name “Archive”; this candidate uses “Archive release”. Actual archive, Undo and reload preserve all eight CSV records and all columns. Version1.4.6 accepts both names and keeps all eleven behavioral assertions unchanged. The revision was registered before replaying every original completed output.

The real first-delivery failure is visible editable detail after a search excludes that record. A separate two-line refinement derives detail from the visible collection and refreshes it after search. [Matched before/after observations](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release31-benchmark/trial1-followup/matched-search-observations.json) retain record REL-105 and its unsaved owner when the query is cleared; Save and reload retain the new owner.

[Operate the original](../candidates/queue-release31-productive-ui-1/) · [Operate the refinement](../candidates/queue-release31-productive-ui-1-followup/) · [Exact patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release31-benchmark/trial1-followup/change.patch)

## All three new independent first deliveries

| Trial | First-output result, evaluator v1.4.6 | Observed generation time | Output and evidence |
|---|---:|---:|---|
| 1 | 10/11 | 362.155 s | [Operate](../candidates/queue-release31-productive-ui-1/) · [Generation](queue-release31-productive-ui-1-generation.json) · [Evaluation](../runs/queue-release31-productive-ui-1-eval146.json) |
| 2 | 11/11 | 364.358803 s | [Operate](../candidates/queue-release31-productive-ui-2/) · [Generation](queue-release31-productive-ui-2-generation.json) · [Evaluation](../runs/queue-release31-productive-ui-2-eval146.json) |
| 3 | 11/11 | 305.432740 s | [Operate](../candidates/queue-release31-productive-ui-3/) · [Generation](queue-release31-productive-ui-3-generation.json) · [Evaluation](../runs/queue-release31-productive-ui-3-eval146.json) |

The three frozen first outputs pass 32 of 33 checks; two first outputs pass every check. Each generation used the same frozen skill, original fixture and target budget in a fresh conversation. Trials 2 and 3 received no earlier trial output or evaluation feedback. Exact bootstrap exposure and builder-side test corrections remain in each generation record.

Trial 1's separate repair remains feedback-informed. It receives no independent generation duration or visual rank. The first-delivery failure, original evaluator failure and corrected replay remain published. [Structured generation results](generation-results.json) keep first outputs and the repair separate.


## Same evaluator replay of all original completed outputs

| Original arm | Repetition1 | Repetition2 | Repetition3 |
|---|---:|---:|---:|
| apple-design | 10/11 | 10/11 | 10/11 |
| diagram-design | 9/11 | 10/11 | 10/11 |
| hallmark | 11/11 | 10/11 | 10/11 |
| impeccable | 9/11 | 9/11 | 10/11 |
| jakub-skills | 9/11 | 10/11 | 10/11 |
| modern-web-guidance | 9/11 | 10/11 | 10/11 |
| no-skill | 8/11 | 9/11 | 8/11 |
| productive-ui | 11/11 | 11/11 | 11/11 |
| taste-skill | 9/11 | 10/11 | 9/11 |
| ui-ux-pro-max | 10/11 | 9/11 | 10/11 |

[Complete replay summary](replay-summary.json) links every new result. Original reports and sources were not edited. These results evaluate behavior; the original visual vote remains attached to its original review.

Three unavailable Stitch attempts remain unavailable. Original failures and evaluator output remain under each run or the [replay evidence](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release31-benchmark/evaluator-replay/complete.json).
