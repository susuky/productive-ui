# Atlas cold review 134 — preregistration

Recorded before the first product navigation. Independent UI-only Phase 1. No product source, internal skill source, builder report, other review, git history, or competitor material has been consulted. The repository AGENTS.md and WebCodex operating skill are the only project instructions read. Scores and rules below will remain unchanged after exploration.

## Goal and success

Evaluate whether a person can use this product as a daily training notebook: begin from blank, record a real session without losing attention to the interface, revisit and correct it, reuse useful structure, preserve detailed notes, move the complete record, and continue when the network is absent. Presentation quality counts when it affects clarity, usable workspace, or task execution.

## Rubric (100 points)

| Dimension | Weight | Earned by |
|---|---:|---|
| First use and finding work | 12 | Blank start explains the next useful action; records and empty results can be found without external instruction. |
| Training entry and completion | 23 | Several exercises and sets, realistic decimal loads/reps/RPE, planned and complete states, clear units and immediate correction. |
| Narrative and keyboard editing | 15 | Long multilingual titles and notes, middle-of-text edits, Undo/Redo, save/reload, visible focus, understandable controls. |
| Durability, offline and transfer | 22 | Complete saved values survive reopen, true offline cold start and edits, native export/import preserves raw user data and relationships. |
| Daily return, relations and reuse | 13 | Navigation, sorting, dates, relationships, copying/reusing records and settings support repeated daily work. |
| Responsive layout and text access | 15 | Desktop and narrow/short screens remain clear; real doubled text preserves content, active editors and usable controls. |

Start each dimension at its weight. Each independent reproducible finding is assigned exactly one primary dimension; secondary consequences are discussed without duplicate deductions. Deductions are capped at that dimension's weight.

## Severity and deductions

- S0 observation: 0. Preference, expectation unsupported by the visible product, or harness-only error.
- S1 friction: 1. Local ambiguity or inconvenience, immediately recoverable, no incorrect saved result.
- S2 material friction: 3. Repeated extra work, concealed content/control, or confusing feedback with a straightforward working route.
- S3 major: 7. A required everyday outcome fails or requires substantial workaround; important saved values become incorrect; responsive access materially blocks a workflow.
- S4 critical: deduct the entire primary dimension. Irrecoverable loss/corruption of ordinary saved records, or the basic record/save/reopen journey is unusable.

A suspected defect receives no deduction until reproduced from a clean applicable state and separated from automation mistakes. The initial failure and every diagnostic result remain in evidence. Missing product features count only when a required daily outcome has no usable route in the actual UI. Input values will be judged against their visible labels and constraints.

## Decision rules

Daily adoption: YES at score >=80, no S4, no unresolved S3 in recording/saving/reopening/offline data continuity, and all required flows have an observed workable outcome. Otherwise NO, with exact blockers.

World-class: YES at score >=92, no S3/S4, no unresolved loss or silent field alteration on native transfer, and complete observed success across required keyboard, small-screen, doubled-text and true cold-offline flows. Otherwise NO. This is a direct assessment of the finished experience, not an improvement-over-baseline score.

Scores will not be adjusted to hit a desired target. Final report will list every deduction, its primary dimension, severity, evidence and practical effect.

## Observation protocol

Use isolated owned runtime/profile only. Viewports: 1440x960, 390x844, 320x568, 390x480. Before true 200% text, remove temporary styles, set viewport, settle, read every nonroot element's original computed font size and finite line height, then multiply by two with root 16px and zoom 1. Unknown normal/auto line heights are recorded as unknown. Repeat measurement for active/pending editors and newly mounted saved components. Inspect screenshots alongside geometry.

Use native UI export with original full file preserved, then native import into a separate fresh blank runtime. Compare every original raw field, including IDs, relations, arrays, order, timestamps and full strings. Owner/envelope differences are listed explicitly without normalization. No added hash, checksum or fingerprint.

Close all owned browsers and owned runtimes. Relaunch a new persistent browser with offline=True, initially about:blank, and perform the first product navigation offline. Read back complete notes, values and relations; modify, Save, Reload, and native-export offline. Record exact failures and recovery.

## Boundary

No product edits, no shared-service interruption, no git stage/commit. Do not inspect actual Atlas/Kanso services or projects. Phase 1 ends with sealed UI conclusions. Phase 2 is not authorized.
