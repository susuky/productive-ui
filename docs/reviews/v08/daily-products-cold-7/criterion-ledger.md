# Criterion ledger — daily products cold review 7

## Result

| Product | Revision | Score | Daily-use choice | Frozen world-class judgment |
|---|---|---:|---|---|
| Kanso | v08 iteration-9 | **86/100** | Yes | Not yet for the complete reviewed research workspace |
| Training Atlas | v08 iteration-10 | **94/100** | Yes | Yes for the reviewed daily training and recovery loop |

Scores follow [the repository rubric](../../../design-quality-rubric.md): ten criteria, each 0–5, sum × 2. The first judgments were frozen before the rubric, build/deployment logs, or outside calibration were read. They remain in [first-verdict.md](first-verdict.md). These are one independent agent's observations, with zero human reviewers.

## Scope and provenance

The assignment was to use fresh fictional data through ordinary daily tasks. I operated Kanso exploration, a 45-section note, tagging, search, graph scope, canvas insertion, source navigation, returns and chosen zoom. I operated Atlas morning overview, actual set editing and completion, return/reload, next-exercise transition, overview customization, recovery range and sleep detail.

The app viewports were 1440×900, 390×640, 320×568, and 390×360 while an input/editor was focused. The short view simulates limited available height; it was not a physical phone keyboard session.

Before the first verdicts, I read only the two permitted fixture setup resources and the Atlas setup helper. I did not read application implementation, prior reviews, author diagnoses, or change logs. After freezing both verdicts, I consulted the official references below, read the rubric, and inspected existing build/deployment logs. No application source was edited.

The exact observed entry assets were Kanso `/assets/index-D6xA1QB0.js` from `/tmp/kanso-v08/dist-iteration9`, and Atlas `/assets/index-MyIBjgAR.js` on preview port 3015. The synthetic Atlas account began at 2/12 sets. [Identity record](evidence/identity.json) names the source snapshots and deployment evidence; no app-repository commit is claimed to identify the whole dirty working tree.

## Independent visual calibration

### Kanso: Obsidian Canvas

I independently chose [Obsidian's official Canvas page](https://obsidian.md/canvas). I inspected the rendered page and downloaded its [official Canvas image](https://obsidian.md/images/canvas/canvas-hero.png). This is an **official promotional reference**, not an operated Obsidian session.

The [reference view](evidence/reference-obsidian-canvas-view.png) shows file labels outside note cards, deliberate card/content boundaries, restrained controls, and differentiated embedded material. Its spatial canvas also requires scale/pan tradeoffs; small text in a fit-all view is not, by itself, a Kanso defect. My useful comparison is the clarity of a note card's identity and content hierarchy. Kanso's [selected two-note canvas](evidence/kanso-14-canvas-notes.png) exposes separate text-object boxes and a drawing-oriented selection treatment; the richer document hierarchy becomes flatter on the canvas.

Kanso's [actual exploration entry](evidence/kanso-01-desktop.png) has a clearer reading invitation than the reference's spatial editing view: the featured note, serif display title, search, and concise list make a useful first action obvious. These are different surfaces, so this observation is a task-specific strength, not a claim that Kanso outperforms all Obsidian workflows.

### Atlas: Hevy

I independently chose [Hevy's official workout logging guide](https://www.hevyapp.com/features/track-workouts/). The [downloaded official set-logging image](evidence/reference-hevy-set-logging-original.png) is the inspected reference. It is an **official feature-guide screenshot**, not an operated Hevy app.

The Hevy image emphasizes a completed row in green while preserving previous, weight, reps, RPE, and completion columns. Atlas makes a different deliberate choice: [the next unfinished row](evidence/atlas-04-training-mobile.png) receives the strongest surface and type emphasis, and completed rows collapse behind their count. After the current exercise finishes, [the next exercise's first row](evidence/atlas-11-next-exercise.png) becomes the visible active target. For the assigned repeated set-logging task, this is a concrete visual and interaction advantage: attention is directed to the next decision rather than the completed history.

Atlas's morning overview also places the ongoing session and recovery/sleep context into one coherent visual system. The advantage claimed here is for this combined morning-to-training task, not a feature comparison of the two products.

The first Hevy browser element capture contains a loading spinner and is retained as `reference-hevy-set-logging.png`. It is not used for calibration; the completed original image is used. Source URLs and downloaded-file provenance are in [reference-downloads.json](evidence/reference-downloads.json).

## Kanso criterion record

| Criterion | Score | Observed evidence and consequence | Refinement or exceptional result |
|---|---:|---|---|
| First impression | 4 | [Desktop](evidence/kanso-01-desktop.png) and [phone](evidence/kanso-07-mobile-explore.png) make exploration, search and the featured note clear. The desktop sidebar gives an empty shortcuts group its own persistent row and displays notebook names again among tags, adding secondary visual weight beside a strong main object. | Collapse the empty shortcuts group into its existing add/menu entry; reduce repeated category emphasis. Preserve the editorial featured note. |
| Composition | 4 | The list and editor have good alignment and reading width. In [the one-layer graph](evidence/kanso-10-related-graph.png), a single adjacency/suggestion panel takes roughly two-fifths of the work area and leaves a large unused lower column, while the graph has two nodes. | Use a more compact adjacent-note panel or allow it to collapse while retaining its header, increasing usable graph space without adding another row. |
| Typography | 4 | [The long document](evidence/kanso-02-long-note.png) has clear title, section and body roles, and [short editing](evidence/kanso-06-short-active-edit.png) stays readable. [Canvas cards](evidence/kanso-14-canvas-notes.png) put a title, excerpt and section heading into similarly dense text blocks, weakening the hierarchy used successfully in the editor. | Give card title, source identity and brief excerpt distinct roles; shorten the preview before showing another section heading. Obsidian's official card/file boundaries provide the relevant calibration. |
| Assets and character | 4 | The green identity, restrained icons and serif exploration title are distinctive. [Canvas selection](evidence/kanso-14-canvas-notes.png) shifts into multiple purple/blue text-object outlines and drawing controls, visually separated from the green note and graph language. | Integrate note-card selection and source identity with the established palette/geometry while keeping drawing affordances available. This is a product-specific seam, not a penalty for using a component library. |
| Finish across states | 4 | Search matches and [empty results](evidence/kanso-09-search-empty.png) are finished and actionable. [Mobile insertion](evidence/kanso-23-mobile-insert.png) is legible. After insertion, [selection](evidence/kanso-24-mobile-inserted.png) gives 原筆記 a wide label while insertion and other controls become icons, and the card exposes separate text selection boxes. | Keep note-related toolbar hierarchy stable between unselected and selected states; make the note card read as one coherent object before exposing text-object details. |
| Discovery and completion | 4 | All requested tasks completed through visible controls. The [45-section editor](evidence/kanso-02-long-note.png) has formatting and tags but no visible chapter navigator in the default view. Returning to a named section presents a long scroll surface. Hidden menus were not inspected for another outline mechanism. | Add an unobtrusive section-navigation entry in the existing editor toolbar or margin. This finding concerns the default working surface, not absence of an underlying feature. |
| Continuity and control | 5 | The appended experiment and 冷讀實驗 tag survived reload. Related scope changed 2/1 → 3/2 → 14/11. Chosen graph scale and [80% canvas zoom](evidence/kanso-18-canvas-zoom-reload.png) survived reload. Original-note navigation returned correctly through both app Back and browser Back. | Difficult preserved state was directly operated: content, tags, graph scope, source context, canvas objects and user-selected camera. See [raw outcomes](evidence/kanso-raw-output.jsonl), especially savedText/tags, chosen/reloaded zoom, and source/back URLs. |
| Responsive and accessible interaction | 4 | At 320 px the document remains readable; at 390×360 the caret line is visible and document overflow was false. Mobile canvas insertion worked with search plus ArrowDown/Enter. The selected canvas accessibility tree includes unnamed radio options for drawing style/font size, making those options hard to distinguish without sight. | Name the exposed style options. The accessibility-tree observation is in the raw output following the two-note insertion. Fit-all canvas text size is recorded as a spatial tradeoff, not an accessibility failure. |
| Frontend behavior | 5 | Own browser actions verified durable note/tag writes, truthful saved status, valid empty search recovery, related-scope counts, source return, and camera persistence. No pageerror was recorded. Existing build log finishes successfully; diff-check exit is 0. | The multi-surface persistence task was actually completed. Build evidence was inspected after the verdict, not rerun by this reviewer. No forced network failure is claimed. |
| Fit to the brief | 5 | The required research workflow was completed with the 14-note fixture, long content, graph and canvas, through ordinary controls. The product retains a calm writing surface and direct exploration entry while supporting the richer object types. | The preserved long-note, graph and canvas loop solves the assigned task. The first verdict's remaining craft refinements remain visible rather than being recast as blocking failures. |

**Total: 43/50 × 2 = 86/100.**

## Atlas criterion record

| Criterion | Score | Observed evidence and consequence | Refinement or exceptional result |
|---|---:|---|---|
| First impression | 5 | [Desktop overview](evidence/atlas-01-desktop-overview.png) and [390 px overview](evidence/atlas-02-mobile-overview.png) present one dominant ongoing session and a clear continue action, with recovery and sleep immediately legible. | The active workout is a purposeful light surface against the dark product, not another equal card. Against the declared Hevy logging reference, Atlas adds morning readiness context while retaining a single obvious next action. This advantage is scoped to the combined task. |
| Composition | 4 | Overview and logging have strong task hierarchy. In [mobile recovery](evidence/atlas-18-recovery-mobile.png), the score and large trend card consume the first viewport, while the HRV/RHR/sleep components needed to interpret that score sit below it. | Place a compact component summary near the score, or reduce the chart's initial height so score and its contributing metrics can be compared with less scrolling. |
| Typography | 5 | [Active logging](evidence/atlas-04-training-mobile.png) gives current weight/reps the strongest data role while labels and completed-count metadata recede. [320 px logging](evidence/atlas-10-narrow-training.png) retains the hierarchy. Sleep separates duration, time interval and efficiency without verbose labels. | Relative to Hevy's more uniform pending-row treatment, Atlas's active-row type weight and surface make the next entry identifiable at a glance. The advantage remains after actual edits and the next-exercise transition. |
| Assets and character | 5 | The olive background, pale active-workout surface, lime actions, amber recovery, lavender sleep stages and restrained exercise image share a coherent visual vocabulary across [overview](evidence/atlas-01-desktop-overview.png), [training](evidence/atlas-04-training-mobile.png) and [sleep](evidence/atlas-22-sleep-mobile.png). | Compared with the reference's conventional blue/white logger, Atlas gives training priority and different physiological data distinct yet compatible visual identities. The charts encode the fictional records rather than supplying decorative imagery. |
| Finish across states | 4 | Saved and narrow states stay polished. In [overview editing](evidence/atlas-13-customize-desktop.png), each module gains another title/header row and the editing grid changes placements relative to the compact normal overview, creating extra visual searching during reordering. | Keep editing controls compact and preserve more of the normal module placement/reading order, so the editing state remains a direct preview of the saved layout. |
| Discovery and completion | 5 | Continue training, current-row completion, completed-count expansion, custom range and 查看這晚睡眠 were all found through visible names. [The next exercise](evidence/atlas-11-next-exercise.png) became available without locating a separate flow. | The full chain was completed with no implementation knowledge: morning → actual weight/reps/RPE → complete → reload → next exercise, plus customize and recovery-to-sleep. |
| Continuity and control | 5 | After returning and reloading, bench set 3 remained 67.5 kg × 7, RPE 8.5, progress 3/12. It advanced to 4/12 then 5/12. [Saved customization](evidence/atlas-16-customized-reload.png) retained first-position sleep, ½ width and hidden VO₂max. [Recovery return/reload](evidence/atlas-26-recovery-return-reload.png) retained 11/20–12/03 and selected 12/03. | Multiple independent state types survived real navigation and reload: input values, completion, next-exercise state, layout order/width/visibility, selected date and custom range. |
| Responsive and accessible interaction | 4 | 320 px logging is usable; fields have explicit names and the [390×360 focused input](evidence/atlas-05-short-active-edit.png) is fully visible with no horizontal document overflow. In that short view, the persistent bottom navigation still consumes about 66 px and partly limits the following-row context. | Reduce or hide bottom navigation during the short focused-edit state, preserving more space for the active and next set. This is a simulated short viewport observation, not a claim about physical keyboard behavior. |
| Frontend behavior | 5 | Actual browser outcomes show exact stored values and progress, correct custom-range routing to the selected sleep date, and durable layout changes. No pageerror was recorded. Existing build/typecheck logs report exit 0; recording-unit output reports 10 passed, including a failed-write retry case. | Difficult data/result states were independently operated; build and failure-unit evidence were read afterward and are explicitly author-run logs. No forced browser network failure is claimed. |
| Fit to the brief | 5 | Morning review, active logging and recovery/sleep remain one coherent daily experience. Secondary adjustment controls stay in existing headers or menus. The tested next action is visible at 390 and 320 px and the user can choose their overview order. | The product solves the actual repeated-use sequence and preserves personalized control. The affirmative world-class judgment applies to this operated loop. |

**Total: 47/50 × 2 = 94/100.**

## Completion gates and observed results

| Gate | Kanso | Atlas |
|---|---|---|
| Required task result | Completed all assigned note, search, graph and canvas flows | Completed assigned training, customization, recovery and sleep flows |
| Data preservation | Long text and tag persisted; canvas objects persisted | Exact edited values and 2→3→4→5 progress persisted |
| Return and control | App Back, browser Back, chosen graph/canvas view retained | Return/reload, next exercise, custom layout and range retained |
| Narrow/active interaction | 320 px reading, mobile insertion, 390×360 caret visible | 320 px logger/sleep, 390×360 actual input visible |
| Feedback | Saved state and useful search-empty recovery observed | Sync feedback and correct completed counts observed |
| Errors | No product-blocking failure or pageerror observed | No product-blocking failure or pageerror observed |

The original Kanso locator misses are preserved in `failures.jsonl`. They resulted from assumptions about accessible names/newlines and are not counted as product failures. Atlas setup later encountered a wrong metadata filename (`deployment.json` versus `deployment-result.json` in Kanso's artifact directory); this is also retained as a tooling/evidence-path miss. No runtime behavior was changed to obtain a pass.

## Build and identity evidence read after the freeze

- Kanso: `docs/cases/products/kanso/v08/iteration-9/build.log` reports successful build into the explicitly selected dist directory; `diff-check.log` reports exit 0; `deployment-result.json` describes the separate existing deployment. The review itself used its own fixture server, not port 4310.
- Atlas: `docs/cases/products/atlas/v08/iteration-10/build-checks.json`, `build.txt`, and `typecheck.txt` report success; `recording-unit.txt` records 10/10 passes. The deployment record and independently observed page script agree on `index-MyIBjgAR.js`.
- These build/test artifacts were inspected, not re-executed. The independent work here is the browser use recorded in this review folder.

## Scope of the three adoption questions

This review supplies product-level evidence: yes to daily use for both, an affirmative world-class daily-loop judgment for Atlas, and a remaining craft gap for Kanso. A sole-installed-skill decision, a novice prompt-to-delivery experiment, and a further-request before/after experiment were not part of this agent's assignment. Their statuses are recorded explicitly in [judgments.json](judgments.json), with no aggregate adoption vote inferred from two final products.

## Evidence and replay

[Evidence guide](evidence/README.md) indexes captures, raw actions, outcomes, locator failures, official downloads, and the fresh-fixture replay command. Both reviewer-owned browser processes exited 0; the Kanso fixture child was shut down. Existing Atlas and Kanso app servers were left running.
