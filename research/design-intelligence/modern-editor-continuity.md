# Spline and Rive: continuity between generated and human-edited work

Observed 2026-12-15, 19:25–19:31 UTC. Research candidate; the installed Productive UI skill is unchanged.

## Decision

Keep the existing camera and object-identity guidance. Test queued selection as a narrower extension before changing the skill. Treat a generation-to-human handoff as successful only when the next ordinary edit is possible in the receiving product.

The productive part of these references is the continuity of the work. Their surface treatment also has useful hierarchy, but does not establish that a darker or more animated interface will improve one of our tools.

## Sources and actual observations

| Source | What was inspected | What it establishes |
| --- | --- | --- |
| [Spline homepage](https://spline.design/) | Live Chromium page at 1440×900 and 390×640 | A single large proposition, a primary human entry and a secondary agent entry, with the editor preview below. At the captured phone height, both entries are visible and the preview only begins at the bottom. |
| [Spline AI Agent documentation](https://docs.spline.design/spline-ai/ai-agent) | Official documentation | Agent edits use the editor's normal commands and undo history. Sent messages retain the original selection; queued prompts retain their submission context. Automatic camera following yields to deliberate camera manipulation. |
| [Spline Code and Logic](https://docs.spline.design/interaction-states-events-and-actions/how-code-and-logic-work) | Official documentation | Sidebar logic, file-local code and application code have different editing and export contracts. Exporting to plain three.js does not retain Spline logic. |
| [Rive editor page](https://rive.app/editor) | Live Chromium page and official text at both sizes, including the agent/human handoff section | The desktop hero places a large editable product example under concise introductory content. The handoff section pairs explanation with a concrete starting prompt. The captured phone section puts its longer explanation before the next action, which is below the viewport. |

The live pages returned HTTP 200. The local observations preserve requested and observed UTC, final URLs, titles, headings, viewport sizes and captures in `.artifacts/design-intelligence/modern-references/`. Captures are research records; no external artwork is copied into The Work. This inspection exercised public pages, not the signed-in editors or paid generation.

## What transfers

**An output can remain part of the original medium.** The Rive example shows layers, properties and a timeline around the result. That presentation makes the next edit concrete. A comparable Work entry should lead to its ordinary editable artifact, including native import or a direct open action, when that is the product's actual capability.

**Context can remain visible at the action.** Spline's retained selection is a reference to the objects used for the request. This is more specific than a generic activity indicator. In a task that already has a queue, the pending item can communicate its scope in the same space it already occupies.

**Control can change hands without resetting the work.** Camera following is useful while someone watches an automatic change. Once that person changes the view, their next action supplies the new intent. Our existing spatial-editor guidance already describes respecting a deliberate pan and preserving a useful selection across viewport changes.

**A modern layout still spends vertical space.** Rive's desktop columns work well for the inspected section. Its mobile stack spends the first captured screen on explanation. Spline exposes both start actions in the phone capture, but its preview is mostly below that screen. These are tradeoffs in those pages, not universal layouts to copy into a compact working tool.

## Existing skill coverage

The current interaction reference already covers:

- Acknowledgments bound to the submitted object and complete values, without replacing newer typing or another open record.
- A selected object's identity through editing, navigation, reload and dependent readouts.
- Native input history, durable saved work and the exact original export contract.
- Manual camera/zoom intent and an explicit Fit mode.

Adding another general paragraph about continuity would duplicate those requirements. The possible gap is the earlier moment when an operation is queued but has not begun. A later completion can refer to the correct job while the job itself was constructed from the wrong, newer selection.

## Candidate to test

> Bind a queued operation to the actual objects selected at submission. Keep its scope visible where it waits, and preserve later selection changes.

This is a research candidate, not an adopted instruction. It applies to an existing queued operation; it does not ask a synchronous tool to acquire a queue.

A useful transfer task should naturally contain delayed work and changing selections. Compare the existing formal skill against the same skill with this small addition. Give both builders the ordinary task and data, not the expected target identities or review sequence. The reviewer should submit one group, select another group while it waits, and inspect the completed native output, current selection and neighboring records. The result must also remain usable with keyboard and phone input.

## Next product work

The current Patchsheet research prototype supplies two fixed work sets. Before it becomes a general Work tool, ordinary imported CSV data needs to keep its original columns, values and row identities through selection, changes, Undo and export. That is a separate product requirement from queued selection. Do not merge these two candidates into one change or infer transfer from their shared vocabulary.
