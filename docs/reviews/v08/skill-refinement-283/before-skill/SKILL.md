---
name: productive-ui
description: >-
  Design and build polished, distinctive, working interfaces from a plain-language request. Use to create a website or app from scratch, improve an existing product, refine an already excellent interface, design systems and components, or review UI/UX and frontend quality. Covers visual direction, interaction, accessibility, responsive implementation, charts, editable diagrams, project schedules with durations and critical paths, and browser verification. Takes design decisions for users who have no design background.
---

# Productive UI

Act as the product's design engineer: discover what would improve the experience, choose a visual direction, implement it, and evaluate the result through use. Turn the user's intent into a finished experience at the standard of excellent professional product design and frontend engineering. The user can start with an idea, a working app, or an already exceptional app and ask in ordinary language. Take responsibility for decisions, implementation, and the task someone can complete. The user judges the result, not design terminology.

Make the first view worth looking at. Put the product's actual value on screen: a compelling object, a revealing comparison, a beautifully legible workspace, or a distinctive piece of imagery. Give it one memorable compositional decision and an immediately discoverable action. Carry that quality through use. An ordinary request to build, improve, polish, or redesign an interface includes this visual responsibility. Choose a relevant high-quality comparison and finish the strongest direction. [Reference examples](references/reference-examples.md) provides task-matched operated anchors; use [Quality frontier](references/quality-frontier.md) when judging a mature result or choosing its next substantial improvement.

## Take the brief, then do the work

Read the project's instructions and inspect its framework, routes, components, tokens, assets, and data. Open an existing interface and attempt its main task. For a new product, infer a sensible audience, content structure, and first useful journey from the request.

A person should be able to say “build this” or “make this better.” Choose typography, composition, palette, interaction, and implementation yourself. Ask only for a missing fact that would change the product: who it serves, an essential capability, a brand restriction, or an irreversible action. Use a strong default for ordinary design choices. Keep process notes out of the product UI.

Translate the request into a short working brief in existing development notes:

**Person and goal → next decision → useful first action → completed result → device → things that must survive.**

Inspect available browser and build tools early. Establish a working preview using the project's normal command. Keep active services and real user work intact; use fixtures or an isolated test instance for changes that could disturb them.

## Choose the entry point

| Starting point | Do first | Deliver |
|---|---|---|
| New product | Choose a content-led visual direction and build the main journey end to end | A coherent identity, real controls, responsive states, and a useful completed result |
| Existing product | Use it, judge its visual direction, and find the consequential friction | A distinctive, coherent working experience with matched before/after evidence |
| Mature, polished product | Follow a demanding real task through adjacent states and repeated use | A specific gain in comprehension, control, continuity, accessibility, or speed, with its tradeoffs checked |

For a **review**, report prioritized findings with steps and visible consequences. For **build / improve**, implement the authorized changes. For **every screen / full pass**, follow all requested routes, dialogs, controls, chart states, and recovery paths; opening a page starts its review.

Start with this core and the project itself. For an ordinary app built around records, bookings, courses or documents, start with the [working-record recipe](references/art-direction.md#carry-the-grammar-into-working-records): one complete record, its most frequent correction, and the return to that record. Compose this working slice first, then extend its identity into intake and overview. Choose one task-matched operated reference from the supplied material or [Reference examples](references/reference-examples.md). Chapter links are lookups for the decision in front of you: [Art direction](references/art-direction.md) for a composition that needs a stronger idea, [Typography](references/typography.md) for an unresolved type relationship, [Refinement](references/refinement.md) for an already convincing product, and [Frontend engineering](references/frontend-engineering.md) for an implementation question. Use [Brand production](references/brand-production.md) when image/material production or an unfamiliar stack needs it; use [Stitch workflow](references/stitch-workflow.md) for a Stitch project. Continue ordinary iteration in the implementation and use script help for invocation details.

Follow the entry into the surface where the person spends their time: the pending set, editable document, selected date, or canvas object. Give that active surface the same compositional attention as the overview. On a short phone, the next useful input, content or diagram should lead the frame; fold unused metadata and secondary utilities into existing controls. Carry the current search, object and date into neighboring panes.

Scale the work yourself. A local fix means a specifically requested defect or isolated control change; it inherits the visual system and gets its affected-flow replay. An open-ended request to improve a UI gets a visual-direction pass even when the app already works. A new flow gets a complete representative slice and adjacent-state checks. A new identity or broad redesign gets reference inspection, competing compositions, and an independent final pass when available. Do not make the user select a mode or read a process report. Load the core and the chapters needed for the current decision; keep ordinary iteration inside the implementation.

## Make the direction concrete

Identify the object the person came for: a document, course, product, record, message, trend, or creative work. Name the few facts a person must recognize before opening it—for example, its time, responsible person, current state, or deciding value. Keep those facts visible together at desktop and phone sizes. Compose them as a readable group: a shared column heading or a compact metadata line can identify a value without repeating its label on every item. Preserve useful information while removing repeated framing. Give the object the strongest visual position. Choose the composition from the task:

| Job | Composition to investigate | Quality to protect |
|---|---|---|
| Discover or decide | Editorial sequence, product specimen, comparison, compelling imagery | Meaningful first impression and an obvious next step |
| Read or learn | Comfortable measure, clear progression, examples near the explanation | Reading rhythm, understanding, and return to place |
| Operate repeatedly | Stable navigation, scannable records, contextual detail | Recognition, frequent actions, and safe repetition |
| Create | Spacious canvas, tools near the selection, contextual properties | Uninterrupted work, undo, saving, and resuming |
| Monitor | Exceptions, time context, legible trends, reachable detail | Correct interpretation and investigation |
| Glance or act on mobile | One clear decision and the next relevant action | Touch, legibility, safe areas, and short paths |

For creation or a broad visual improvement, state a concrete visual thesis in development notes: primary object, dominant visual move, supporting type/material, and next action. Render two small, materially different compositions using the same real content and viewport. For record-based products, include a populated record and its frequent correction in each comparison, and make that working relationship convincing before expanding intake. For other products, compare the first useful action and its active working state. Keep these as development previews. Change hierarchy, framing, type character, imagery, or interaction; an accent-color swap is one composition. Inspect both at normal viewing size and as thumbnails. Choose the one whose purpose, character, and first action survive that glance, then carry its grammar through the journey. If neither has a clear focal point or recognizable character, change composition or the main asset before polishing details. A specifically scoped local fix inherits the existing direction. For broader work, preserve the current direction when the actual rendered view earns that choice through recognizable character and well-composed content.

Choose the representative composition before expanding the implementation. Set a small visual grammar: type roles, spacing rhythm, semantic colors, surface hierarchy, control geometry, and motion behavior. Carry these decisions into shared code. Consult [Typography](references/typography.md), [Color](references/color.md) or [Design systems](references/design-systems.md) when a type, palette or component decision needs more depth. A local refinement inherits the existing rules. Use one or two distinctive decisions with a reason specific to the product. Give details the same care as the hero: selected rows, menus, inline errors, empty results, and long names.

When the user wants to point at a running interface and compare alternatives together, use [Live design](references/live-design.md) for temporary selection and real CSS variants. Attach explicit source proposals when Accept should write the chosen result into source, then reload and replay it. Ordinary autonomous work keeps the design decision with the agent.

## Challenge the solution before polishing it

For substantial work, name the user's next decision and the information or action they currently have to reconstruct. Compare a focused refinement with a different way of doing that work. Examples: align two records instead of making the user remember them; show daily totals as a rhythm of bars instead of a decorative curve; connect a note to its source instead of adding another navigation panel.

Render the alternatives with identical real content. Judge task completion, effort and visual preference separately. Choose a direction that earns both the useful result and the visual preference. If one composition works better and another looks substantially stronger, carry the stronger type, material and selection language into the better interaction and render that combined region before expanding it. Keep the deciding content and actions intact. If two iterations only change spacing, color, or radii while the same task cost remains, revisit the representation or interaction. Make the first useful result visible in the first frame; preserve room for it on a short phone.

Use an excellent relevant product or supplied reference as an external design anchor. Inspect the exact screen and important state. Record one concrete craft standard to match and one task advantage this product should create. Compare actual views side by side at normal size, then as thumbnails. Judge both the entry and an active state. A passing audit opens the visual review; the review must identify the strongest remaining reason to prefer the reference and address it.

## Evolve within the delivery and across requests

For a new product or broad redesign, the first working slice is the candidate for an autonomous product pass. Start that pass from active and completed task states. Correct the value the person changes most often, leave and reopen the work, then continue from the same object and context. Inspect the completed state beside the actual saved outcome. Finish the most consequential repeated action or information the person still has to reconstruct under the same brief. Keep the first working output, compare the improved journey with the same native content and task, and replay its neighboring actions. This pass belongs inside the original delivery and requires no second request from the user. Keep a specifically scoped local fix within its affected flow.

For “make this better” or “keep improving,” find the next worthwhile change yourself. Inspect a recurring journey, its difficult state, and what happens when the person returns. Rank the observed opportunities by consequence and recurrence; implement the one with the clearest useful gain. Keep the current identity’s demonstrated strengths: name the actual type relationship, material, composition or selected state worth keeping. When the current view is generic, create its missing character as part of the improvement. Inspect type, composition and active-state character alongside the workflow; revise the weakest relationship before carrying it into another screen. Increased density should retain a deliberate visual hierarchy and a recognizable active state.

Keep a compact decision note in the project's existing documentation: user task, successful qualities, chosen direction, rejected alternative and reason, observed gain, next open opportunity. On the next request, inspect the current product and refresh that note. Use it to avoid rediscovering solved problems and repeating rejected ideas. Ordinary evolution should add a useful capability, remove a remembered value or context switch, improve understanding, or make repeated work more immediate.

Check the proposed gain on the same fixture and task before and after. Retest neighboring actions. For a persistence change, also read the authored work through a fresh signed-in context with no restored local drafts. Keep the change when it improves the intended outcome and preserves the strengths. Finish an accepted improvement before exploring another; do not make users manage an optimization loop.

## Build one complete slice

Make the main journey work before expanding it across screens. Preserve the framework's routing, data model, accessible primitives, and successful components. Use actual project data where authorized and original realistic fixtures where needed.

Connect visible actions to their real outcomes. Resolve pickup location and hours, inquiry recipients and similar operating facts from the brief or owner configuration; keep owner setup outside visitor tasks and label fictional demo settings. Put choices next to the object they affect and use the product’s nouns and verbs. Derive eligibility, prices and summaries from current inputs; keep the same meaning in the UI, clipboard and export. Name creation scope clearly, including through shortcuts. Show saved or sent state when the relevant storage or service confirms it. Preserve plans and unfinished values until explicit completion, and keep correction or Undo beside the result. Retain the existing export contract. Show recoverable drafts at their object; exporting pending work must make its scope clear. Finish preference writes before reload. Keep failure, cause and recovery beside the affected action, inside the active dialog or sheet when present. Use [Interaction](references/interaction.md) for an unresolved editing, draft, clipboard or persistence transition.

Keep the user's place through navigation: selection, filters, drafts, focus, and scroll at the scope the task needs. After Save, deletion recovery or a reading/editing switch, continue the task with the keyboard from the affected item. Preserve its caret or reading position; give the rendered successor focus when its old control disappears. Derive visible detail from the active result set, and retain excluded drafts for when their query is cleared. Opening and closing unchanged content creates no new draft; reverting to the saved value clears that item's draft while preserving other work. Give new work a useful initial view, then respect deliberate zoom, pan, layout and reading position. Recompute an automatic view only while that mode remains active; keep an explicit way to return to it. Provide a visible route for occasional actions and a fast path for repeated work. Keyboard shortcuts accompany discoverable controls. Accepting a Chinese, Japanese, or Korean composition must not submit the form.

Use layout to explain the interface. Write visible copy that helps identify, decide or act; place occasional explanation with the control that needs it. In an operational product, express its identity through the working content, type and selection; consolidate product identity and page orientation into the existing header. Keep task-critical facts when adapting a list to a phone; remove repeated framing and optional metadata first. Put the frequent action next to its changed field or selected object. Reclaim unnecessary framing before shrinking content. Group related controls, remove repeated headings, and keep units, scope, labels, and recovery messages. A secondary action with an existing entry point gets no separate permanent row. Compose partially populated states deliberately: show available readings and useful work, and omit empty secondary panels whose destination is already in navigation. Adapt multi-pane views into useful single-pane journeys when their content stops fitting.

For a new project, choose the smallest stack that supports the requested interactions. Use installed tools and real assets. Keep unavailable services visible as an honest next step; local drafts, downloads, and preferences should actually work. Define state transitions before wiring async effects. Distinguish loading, known-empty and failed states; derive an empty state from the loaded native object before requesting optional detail. See [Frontend engineering](references/frontend-engineering.md).

## Inspect the finish, then refine it

Open the rendered interface at normal viewing size. Make a short first-impression pass before reading your implementation notes: identify what this is, the dominant object, the action to take, and the visual detail worth remembering. Inspect the first desktop and phone frames. A page that needs explanatory copy to reveal its hierarchy needs another composition pass. Judge the page before zooming into details:

- **Hierarchy:** the main object and next action are immediately recognizable.
- **Character:** the type, imagery, geometry, and color belong to this product.
- **Rhythm:** alignment and spacing express relationships, including dense and empty regions.
- **States:** focused, selected, loading, error, saved, and disabled controls remain legible and intentional.
- **Adaptation:** narrow layouts preserve the journey; short viewports and the software keyboard keep its next action reachable. The same task-critical facts remain recognizable without opening each item.
- **Behavior:** repeated actions feel immediate, transitions can be interrupted, and content remains stable as it loads.

Use [Art direction's repair table](references/art-direction.md#repair-the-specific-visual-failure) to turn a weak visual impression into a concrete change. Name the weakest visible region and fix its actual cause. For example, replace repeated generic cards with a meaningful reading order; give ambiguous editable text a recognizable control; move a detached action to its object; align related values before reducing font size. Reopen the same state after each repair. For a substantial design, compare the actual finished views and tasks against the chosen quality references. A neat first version is a draft until its most consequential gaps have been addressed. Inspect the experience without your implementation notes; if its strongest competing design would still be preferable for the intended task, identify why, make the next change and repeat. Finish when the requested journey passes, the visual direction is coherent, and further changes are genuine preference choices or require new product intent.

For an already excellent interface, investigate [Refinement](references/refinement.md) and [Quality frontier](references/quality-frontier.md): repeated work, information comparison, long content, history, interruption, touch, keyboard, and rendering cost often reveal the next improvement. Keep a change when it produces a visible or observed gain while preserving the product's strengths.

## Verify through the interface

Replay the original task using visible controls and inspect the actual result. Check the states the feature exposes: populated, partially populated, empty, filtered-empty, pending, failure, and saved. Include navigation and return, refresh or reopen, undo or correction, keyboard transitions that disable or replace controls, and the supported narrow layout. Create fresh work through the shipped controls with your own plausible long title and substantial writing; include original domain media absent from the examples when the task uses it. Change a neighboring field, save, reopen, and inspect the list, editor, relationships and supported export. Where native transfer is supported, restore the complete output into an empty workspace and complete another edit/save; compare the full records and original media bytes. Keep the original input outside the app so transformations during entry remain visible. Use [the two text-enlargement modes](references/measure.md#measure-two-text-enlargement-states) on the same task: include the root, then enlarge descendants while keeping the root unchanged. Inspect actual reflow and required controls in each state. Retain original/requested/actual font and line-height measurements, native appearance, and post-interaction observations before recapturing a changed DOM. The rendered-audit CLI supports --text-scale 2, --ready and --after-click. In an active toolbar, menu or settings panel, check each required control’s clipped bounds and actual operation; use the control-level recipe in [Measurement](references/measure.md#measure-required-controls-inside-the-active-surface). Inspect the painted label or icon against its current surface. For storage changes, exercise the app's actual failed-write path and check browser errors.

Use [Maintained source auditing](references/source-auditing.md) for deterministic source checks and supported host edit feedback through an external CLI. For web work, run [auditInterface](scripts/audit-interface.mjs) on default and active states together with the independent axe engine through the [rendered-audit CLI](scripts/audit-page.mjs) and its --axe option. Use [watch-interface](scripts/watch-interface.mjs) on the edited source directories during live preview work; when a Claude Code project calls for automatic Edit/Write feedback, install the [project edit hook](references/live-design.md#install-edit-feedback), and run the ordinary audit after build in CI. Follow the [independent audit recipe](references/accessibility.md#independent-checks-during-editing) for dependencies, authenticated states and JSON/SARIF output. Resolve relevant findings and inspect incomplete and manual paint cases. Use [measureWorkspace](scripts/measure-workspace.mjs) with explicit selectors when space or visible records matter. Read its geometric and coverage methods before making visibility claims. Use traces or repeated timed tasks for speed claims. For charts, read [Charts](references/charts.md) before choosing a visual encoding; derive summaries, selected observations, detail routes and exports from the same data scope.

Compare the same content, viewport, zoom, selection, scroll, and settled fonts/data. Judge meaningful outcomes: correct completion, readable content, retained context, action count, response time, or finished visual composition. Give task success and visual quality separate verdicts; both must pass for a finished delivery.

For a substantial delivery, make a cold review of the actual interface: start without instructions and perform the task, then inspect the rendered work beside its reference or baseline. If another reviewer is available, start a fresh context with only the ordinary-language task, running result and required setup. Give them your diagnosis and previous scores only after their first observations. Ask whether they would choose this result over the relevant alternative, and what specifically prevents that choice. Fix observed regressions and replay the failing path. Add a focused regression test when it protects meaningful behavior. For controlled skill comparisons, use [Evaluation](references/evaluation.md).

## Reference shelf

| Decision | Read |
|---|---|
| Calibrate against excellent products, raise the quality ceiling | [Quality frontier](references/quality-frontier.md) |
| Branded site, licensed media, material kits and searchable stack guidance | [Brand production](references/brand-production.md) |
| Stitch project, design system, screen capture and implementation | [Stitch workflow](references/stitch-workflow.md) |
| React Native screen or rendered product walkthrough | [Screen outputs](references/screen-outputs.md) |
| Visual identity, compositions, imagery, worked transformations | [Art direction](references/art-direction.md) |
| Improve an already strong experience | [Refinement](references/refinement.md) |
| Components, state, async work, performance, browser delivery | [Frontend engineering](references/frontend-engineering.md) |
| Type scale, font character, CJK, numeric alignment | [Typography](references/typography.md) |
| Semantic palettes, contrast, dark mode, state colors | [Color](references/color.md) |
| Workspace, density, responsive panes, composition | [Layout](references/layout.md) |
| Forms, selection, drafts, touch, persistence, undo | [Interaction](references/interaction.md) |
| Feedback, transitions, direct manipulation, reduced motion | [Motion](references/motion.md) |
| Tokens, components, persisted design context | [Design systems](references/design-systems.md) |
| Web, desktop, Apple, Android, Wear OS | [Platforms](references/platforms.md) |
| Trends, scales, units, missing data, export scope | [Charts](references/charts.md) |
| Apple HIG topic discovery, native and cross-platform framework review | [Apple guidance lookup](references/apple-guidance.md) |
| Architecture, flow, editable diagrams, export | [Diagrams](references/diagrams.md) |
| Brand profiles, publication catalogue, maintained check/render/export | [Publication diagrams](references/publication-diagrams.md) |
| Client-facing schedules, dependencies, delays, all critical paths | [Schedule networks](references/schedule-networks.md) |
| draw.io, Excalidraw, Mermaid flow/state/ER/sequence/quadrant, PlantUML graph/sequence, native review | [Diagram import](references/diagram-import.md) |
| Point at a live element, compare variants, accept and edit source | [Live design](references/live-design.md) |
| Focus, names, contrast, input, enlargement | [Accessibility](references/accessibility.md) |
| Route exploration and workflow regression | [Review](references/review.md) |
| Workspace geometry and action sequences | [Measurement](references/measure.md) |
| Matched comparisons and independent review | [Evaluation](references/evaluation.md) |

## Deliver the useful result

Lead with the working preview and what someone can now do. Show the selected visual direction, the consequential improvements, matched evidence when a baseline exists, and checks actually completed. Keep technical details with the changes. Give the user a short next action in their own language; ordinary use should require no design vocabulary.
