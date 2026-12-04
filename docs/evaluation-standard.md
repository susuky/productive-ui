# Evaluation standard

Judge the delivered interface by the work someone can complete, the result it preserves, and the quality of its presentation.

[Open Arena](arena/index.html) · [Run protocol](../arena/protocol.md) · [Queue task](../arena/tasks/queue/TASK.md) · [Metadata example](../arena/run.example.json)

## Quality target

A person with no design training can direct the work with a plain-language goal and obtain world-class design and frontend execution, whether starting from an idea, an existing app, or a world-class interface. Compare the strongest relevant working products, with their actual tasks and states. Treat this as the acceptance target.

Keep three kinds of evidence distinct: independent generations under matched conditions, direct applied-product studies, and independent design preference judgments. The v0.6 [Squoosh study](studies/squoosh/README.md) establishes an external-product improvement with a repeatable before/after test. The v08 [batch](arena/v08/protocol.md) records repeated fresh-agent generations, while the [repair café experiment](studies/repair-cafe/experiment.md) gives a second independent agent an ordinary follow-up request to improve an existing result. Independent visual judgments and functional gates are recorded separately.

## Define an observable task contract

Write the contract before generation: **person → starting state → action → saved result → devices → behavior to preserve**. Name the records, units, export scope, navigation context, and recovery that matter to the task. Identify the first action and what the user should see when the work succeeds.

For the queue challenge, the engineer finds a blocked release, reads its details, assigns a colleague, saves, and returns to a useful queue. Search, filters, archive, undo, CSV export, and the original records remain available. The starting CSV action exports all eight records.

Freeze the fixture, task text, data, and expected outcomes. Keep evaluator code and diagnoses outside the builder's input. Use equivalent public controls when designs choose different wording or navigation.

## Record inputs and source provenance

Retain the exact prompt, starting source, delivered source, agent report, evaluator, and run metadata. Identify repository sources with Git revisions, including the tested skill and any upstream competitor. Record the host-provided model label, reasoning setting when exposed, available tools, browser version, viewport, zoom, storage state, and relevant platform settings.

State whether a time budget is a requested target or an enforced limit. Record elapsed generation time, tokens, and monetary cost when observed; use `null` for values the host does not supply. Give interrupted work, resumed work, and additional feedback their own recorded conditions.

Use original data or material with redistribution rights. For a real-product case, retain the reviewed source snapshot and replace private records with synthetic examples. Keep the source attribution and applicable license with any adapted fixture.

## Apply task gates before preferences

| Gate | Required evidence |
|---|---|
| Completion | Perform the requested action through the interface and inspect the correct result |
| Retained behavior | Original records and required actions remain reachable and accurate |
| Persistence | Reload or reopen the saved result at the scope promised by the product |
| Recovery | Preserve input after the defined failure; undo restores the original state |
| Data meaning | Displayed values, units, selected scope, and exports agree with the task contract |
| Access | Complete the critical workflow with the required keyboard, touch, and device conditions |
| Readability | Inspect rendered text, focus, contrast, overflow, and actionable control sizes |

Publish each assertion and its result. Show the failure text, relevant screenshot, and reproduction steps beside the pass count. Keep workspace geometry, action cost, timing, and visual preference as separate measurements. A speed claim needs observed timing; an action-count claim needs its exact sequence.

The [workspace meter](../skills/productive-ui/scripts/measure-workspace.mjs) and [interface audit](../skills/productive-ui/scripts/audit-interface.mjs) supply rendered observations. Record their selectors and thresholds, review manual paint cases, and complete the task after measurement.

## Adjudicate evaluator failures

Replay a failure against the actual task and visible interface. Classify it as a product defect, an evaluator defect, or an environment interruption. Preserve the original candidate, record the correction, and rerun every affected arm with the same evaluator revision.

The first queue pilot required three concrete evaluator corrections:

| Original assumption | Reproduction | Corrected check |
|---|---|---|
| The owner field must be named exactly “Owner” | Candidates used the accessible label “Assigned to” | Accept equivalent owner-field names, including “Assignee” |
| A filtered queue must export only filtered rows | The task preserves CSV; the starting app exports all eight records | Check the original records and owner data; record filtered export scope as an observation |
| Home, then ArrowDown, changes the owner | Options were Nora, Alex, Mina; the record already belonged to Alex, leaving Save correctly disabled | Choose a different owner, save with the keyboard, and verify the changed value after reload |

These corrections changed the evaluator. The original candidate files remained unchanged. [Evaluator correction record](../arena/protocol.md#evaluator-v11-correction).

## Compare independent generations

Hold the task, fixture, model, tools, reasoning setting, and generation budget equal. Supply only the tested skill to each skill arm; include a fresh-agent no-skill arm. Follow the competitor's documented setup and record the actual references or passes supplied.

Use independent contexts and candidate directories. Preserve every attempt in the chosen batch, including failures, interruptions, and losing results. Label feedback iterations separately and link them to their original run. Group resumed or extended work by its actual budget and feedback conditions.

Run **at least three independent repetitions per arm** before comparing distributions. Report the number attempted and completed, each gate result, and raw measurements. Describe a single repetition as an exploratory run.

## Collect visual judgment independently of the gates

Pair comparable completed artifacts, including candidates with failed task gates. Collect visual judgment before revealing functional results. Release acceptance requires passing the task gates and an accepted visual judgment. Randomize neutral A/B order; match data, selection, viewport, zoom, and starting scroll. Review desktop and mobile states. Give reviewers the task, then collect separate choices for task clarity and visual craft, with ties and short reasons.

Record a visual acceptance decision for each product case: accepted or needs revision, the actual reviewer, and the visible reason. Require a coherent composition, readable hierarchy, recognizable controls, and finished active states. Keep the verdict beside the task results.

Record pair IDs, viewport, reviewer provenance, voter count, and the choices before revealing identities. Browser-local votes can be exported from Arena. Publish the actual collected votes with any preference claim.

## First exploratory queue runs

The first batch used the host label **GPT-6 Astra Pro (host-declared)**, the same queue task, and a shared requested **360-second** implementation target. The target was not host-enforced. Each arm completed one independent generation; original candidate files were evaluated without subsequent fixes.

| Arm | Passed task checks | Observed failed gates | Raw report |
|---|---:|---|---|
| No skill | 10 / 11 | Uncaught error when storage is unavailable | [Run](arena/runs/queue-no-skill-1.json) |
| Productive UI | 9 / 11 | Desktop secondary text at 4.44:1; uncaught storage errors | [Run](arena/runs/queue-productive-ui-1.json) |
| Impeccable | 9 / 11 | Storage failure interrupts the recovery workflow; uncaught storage errors | [Run](arena/runs/queue-impeccable-1.json) |

All three retained failed gates. Impeccable reported 310.4 seconds from first task read to its final notes; elapsed generation time for the other two runs was not supplied. Token usage and monetary cost were not supplied. A feedback iteration is a separate result with its own input, duration, and relationship to the first run.

## Feedback iteration

The initial Productive UI findings led to a concrete acceptance update: run the bundled audit in default and selected states, exercise the app's actual storage failure paths, and inspect browser errors. The audit also gained input-value, placeholder, selected-option and SVG text coverage. The [initial skill input](arena/skills/queue-productive-ui-1/input.md) remains available.

A fresh builder used the revised skill and original task. A connector interruption made its temporary directory unavailable; it reconstructed its own source and completed validation after recovery. This resumed development run passed **11 / 11** checks, with no uncaught page errors. Total reported wall time was **794.7 seconds**, including the interruption; resumed reconstruction and validation took **224.2 seconds**. It appears as a feedback iteration outside the initial pilot's shared budget.

[Raw development result](arena/runs/queue-productive-ui-development-1.json) · [Builder notes](arena/notes/queue-productive-ui-development-1.md) · [Delivered interface](arena/candidates/queue-productive-ui-development-1/index.html).

## Publish the appropriate kind of evidence

- **Designed example:** a fixed-content demonstration of a design or interaction decision, such as the [three demos](results.md).
- **Product case:** a change to an existing application, with original source, a reproducible fixture, matched observations, and the resulting patch. The [product iteration collection](cases/) shows changes across existing applications. The [Codex Fleet experiment](cases/codex-fleet.md) retains its source and measurements; its visual result was rejected during product review and is no longer the flagship case.
- **Skill evaluation:** independent generations under declared conditions, with every attempt and the same acceptance gates.

Link the working result, exact source, raw observations, screenshots, and reproduction command. Keep numerical claims synchronized with the current published artifacts.
