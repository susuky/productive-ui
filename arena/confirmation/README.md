# Confirmation study inputs

Three new briefs test creating a product, improving an existing product and extending a mature editor. Each builder receives only a copy of the assigned task directory and its selected guidance. Keep [the evaluator protocol](protocol.json), the other briefs and prior results outside those inputs.

| Task | Starting point | Work to complete |
| --- | --- | --- |
| [Observing night](observing-night/TASK.md) | A synthetic seven-target plan | Change the queue, record results and pass the whole night to another observer |
| [Fieldbook](fossil-catalog/TASK.md) | A working catalog of eight fictional specimens | Assemble a comparison tray across searches and carry corrected measurements through to the handoff |
| [SvgPathEditor](path-alternatives/TASK.md) | The [licensed upstream Angular editor](path-alternatives/SOURCE.md) and one original outline | Compare alternative shapes in the real canvas and export the chosen path |

## Study design

Compare the frozen Productive UI revision and Anthropic Frontend Design with three independent submissions per task and arm. Pair by task and repetition. This makes 18 fresh submissions and nine blind comparisons. The earlier 36 submissions remain a separate cohort.

Use `gpt-6.3-astra` at `max` and the same 600-second soft target including self-checks. Capture first submissions before evaluation. The primary browser is Google Chrome 152.0.7977.82 at 1440 × 900, 390 × 640 and 320 × 480. The protocol specifies the initial and active states and 12 user outcomes per task. Record separate task-ease and visual-craft judgments. Six of nine visual wins meet the preference threshold. Ties and failed generations stay in the denominator. This study makes no token-efficiency claim.

## Local setup

Serve each static app from its own task directory over HTTP. Use a fresh browser origin for each submission. For the catalog upgrade check, edit the starter first and carry its saved state into the submission on the same origin.

For the SVG task, prepare the dependencies once before timing either arm. Use the upstream `package.json` and `package-lock.json` in a temporary setup directory and run `npm ci --ignore-scripts --no-audit --no-fund` there. Each independent copy of `upstream/` gets a `node_modules` symlink to the absolute path of that shared dependency directory. Each copy has its own source, Angular cache and output. The reference setup used Node 24.15.0 and npm 11.12.1.

From the working copy of `upstream/` run the following command.

```sh
npm run build -- --configuration development --source-map=false
```

Serve `dist/svg-path-editor/browser/` as the HTTP root. Keep runnable previews separate from source. Omit dependency trees, build caches and source maps from submissions. The [source note](path-alternatives/SOURCE.md) records the pinned revision, original entry document, local fonts and licenses.

The session plan, catalog data, catalog starter and notch drawing are original study material under the repository's MIT license.

## Observed result and assistance

All 18 first submissions and all 67 observations are retained. The latest same-source replays pass 216 of 216 task outcomes. The nine anonymous comparisons favor Productive UI for visual craft in three pairs and task ease in four, with one task-ease tie. The visual requirement is six wins, so this revision did not meet it. See the [published comparisons](https://susuky.github.io/productive-ui/arena/confirmation-study.html).

Both conditions used shared dependency preparation before builder timing, the same Chrome and local tools, and project/task identifier clarification when the connector rejected an initial call. Original builder reports retain their actual clock origins: some start before that clarification and some at the first successful file read. Reported intervals therefore include different amounts of setup friction. Host inference-only duration, tokens and cost were not exposed. Do not replace them with working time or text length.

Builder design and implementation took place in separate fresh contexts. The lead prepared assignments and shared setup, collected first submissions, and corrected evaluation navigation after inspecting actual controls; the frozen first source remained unchanged. Per-trial intervention and interruption fields were not collected consistently. Preserve explicitly reported events and leave unrecorded details unknown. The next cohort records the common assistance fields prospectively.

The original unreviewed pair 09 packet lacked two active frames. Its original input manifest and preparation event are retained under evidence/arena-publication, and the same preassigned A/B labels were repackaged after both v9 replays supplied all six required frames. Its reviewer first opened it after the corrected packet notice. The [saved review](../../docs/arena/reviews/confirmation-pair-09/review.md) records that order.
