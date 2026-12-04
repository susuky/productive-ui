# Design quality review

Use this rubric to review a delivered case at a declared revision. Record the brief, entry URL, viewport, data state, reviewer type, and any design references before assigning scores. Review the running result and its saved screenshots. Keep earlier reviews with the revision they describe.

## Review order

1. Open the normal entry without the author's explanation. Inspect the first desktop and phone frames.
2. Identify the product, the main object, the first useful action, and its distinctive visual decision.
3. Complete the requested task through its real controls, including return and persistence where expected.
4. Inspect the active, narrow, long-content and recovery states relevant to the task.
5. Compare the result with the relevant baseline or reference. Record concrete findings and their visible consequences.
6. Score the criteria below from those observations. Reopen any repaired path before changing its verdict.

An independent reviewer receives the brief, running artifact, supported devices and necessary setup. The author supplies implementation notes after the reviewer has explored the result. Label agent reviews and human reviews with their actual provenance.

## Completion gates

A delivered case must preserve required features and data, produce the correct task result, expose usable keyboard and narrow-screen paths, and give accurate save/failure feedback. A failed gate remains visible beside the quality assessment. Preserve the failure and the later repair as separate observations.

## Case rubric

Score each criterion from 0 to 5. Multiply the sum by two for a score out of 100. Visual criteria account for half the points. Score the relevant product: a mature editor can earn first-impression distinction through exceptional composition and precision while retaining its identity.

| Criterion | Full-credit observation |
|---|---|
| First impression | The normal first desktop and phone frames reveal the product's value, a dominant object and a natural first action; a specific visual decision makes the result worth examining |
| Composition | Hierarchy, grouping, alignment, density and whitespace communicate the intended reading or working order without redundant framing |
| Typography | Display, reading, control and data roles are deliberate; real and long content stays readable and aligned at actual size |
| Assets and character | Imagery, illustration, color, geometry and iconography form a coherent identity grounded in the product's content; the main asset rewards its scale |
| Finish across states | Detail, selection, editing, empty, pending, error and narrow states that exist in the task carry the same visual quality as the entry |
| Discovery and completion | A first-time person finds the next action and completes the intended outcome through visible controls without implementation knowledge |
| Continuity and control | Repeated use, return, selection, drafts, undo and saved results behave consistently where the task calls for them |
| Responsive and accessible interaction | Relevant viewport changes, text enlargement, touch targets, focus, names, contrast and keyboard routes remain usable |
| Frontend behavior | Changed logic produces correct values, truthful async feedback and durable results; relevant failure paths and build checks have been exercised |
| Fit to the brief | The result solves the actual audience's task, respects required constraints and established strengths, and avoids asking the user to supply routine design decisions |

### Score anchors

- **0 — Missing:** the required capability or observed evidence is absent.
- **1 — Broken:** a material failure prevents the criterion from being met.
- **2 — Draft:** the basic approach exists, with several consequential problems.
- **3 — Competent:** the criterion works, with a concrete design or interaction weakness.
- **4 — Strong:** a clearly finished result, with a specific worthwhile refinement remaining.
- **5 — Exceptional execution:** the reviewer identifies a concrete advantage over the declared strong reference or matched alternative, sees deliberate craft in the entry and active states, and completes the required task. Name the advantage and show the observed artifact. For engineering criteria, demonstrate the difficult state and preserved result.

Every score below five needs a concrete finding with the state, consequence, and proposed correction. Every five needs a short observation pointing to the artifact or completed action and, for visual criteria, the external calibration. Closing a defect changes the affected gate; it does not automatically award full visual credit. Do not convert an unobserved state into a passing check. If a criterion cannot yet be assessed, record it as unreviewed and finish the relevant inspection before publishing a total.

A score is a review of a particular artifact and scope. Publish the dated observations and revised result rather than changing an earlier evaluation in place.

## Review the skill and repository

Review the following evidence alongside case scores. Keep the scope visible so a visitor can decide whether to adopt the skill.

| Adoption question | Evidence to inspect |
|---|---|
| Can a novice delegate the design? | Fresh-agent execution from a plain-language brief, with the actual prompts, output and intervention history |
| Does the method transfer? | New-product, existing-product and mature-product tasks; different content structures and visual identities |
| Does it improve an excellent product? | Original source and behavior, concrete patch, preserved strengths and a replayed gain |
| Does it outperform another workflow? | Matched fresh runs using the declared model, tools, brief, budget and competing skill; include every attempt |
| Are the results trustworthy? | Unchanged historical outcomes, actual screenshots, reproducible checks and reviewer provenance |
| Is adopting it straightforward? | A working installation path, clear triggering, ordinary-language usage, a useful result and maintainable code |

Keep adoption findings actionable: identify the missing experiment, artifact, behavior or explanation and complete it. Use demonstrated scope for published claims. Report preference votes only after actual judging, with the number and type of reviewers.

## Review record

Use a short record per reviewed revision:

- Brief, entry URL, revision and viewport/state.
- Reviewer type and how the artifact was presented.
- Completion gates and observed actions.
- Criterion scores with reasons.
- Concrete repairs and their retest results.
- Remaining design choices that depend on product intent.

Link the actual source, checks and views. A screenshot supports visual review; a completed browser action supports its behavior. Keep those observations together so another reviewer can reproduce the judgment.

## v0.8 cold acceptance

Use a new agent context for each acceptance review. Provide the task, running result, required setup, this rubric, and the comparison source. Withhold builder diagnoses, previous scores, preferred answers and other reviewers' reports until the first review is saved.

Record three judgments in the reviewer's own words:

1. Would you choose Productive UI as your sole installed UI/UX skill for the tasks exercised, replacing the alternatives you inspected? Name the artifact or behavior that determines the choice.
2. Can a person with no design background obtain a world-class interface and complete product experience through this skill, using the ordinary-language requests in this evaluation?
3. Did a further ordinary-language request produce a new useful improvement while preserving the already accepted product?

Give a score only after actual inspection. Preserve each first verdict with its exact source and environment. Save repairs and retests separately; never edit the first verdict to imply it passed initially. A review can accept one task and identify a transfer gap on another.

The target is affirmative evidence across new-product, existing-product and continued-refinement work, with three independent cold reviews. Report the number actually completed and their exact judgments. Public claims use observed results.
