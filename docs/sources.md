# Sources and design influences

Productive UI draws on the following projects to improve software people use throughout the day: editors, dashboards, queues, and other working interfaces.

The emphasis is practical: protect the workspace, shorten repeated actions, preserve useful context, and exercise the whole task in a running application.

Reviewed on December 3, 2026.

## Source map

| Project | Influence | Upstream license |
| --- | --- | --- |
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) | Focused platform guidance and browser-aware native implementations | Code: Apache-2.0; guides: CC BY 4.0 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | Extract the existing design system before exploring alternatives | Apache-2.0 |
| [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills) | Observable interface review, frequent interactions, and state coverage | MIT |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Coherent art direction and rendered checks at intended sizes | MIT |
| [Impeccable](https://github.com/pbakaus/impeccable) | Focused design passes and product-aware iteration | Apache-2.0 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Targeted retrieval by product, interaction, and implementation stack | MIT |
| [Hallmark](https://github.com/Nutlope/hallmark) | Deliberate visual alternatives and independent final review | MIT |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Meaningful visual relationships and removal of redundant structure | MIT |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | Familiar platform behavior and device-specific review | Repository: MIT; HIG references contain Apple documentation |

## What each project contributed

### Modern Web Guidance

Use the browser's native capabilities when they fit the supported runtime. Retrieve guidance for the actual interaction before introducing a custom implementation or dependency.

Productive UI follows that approach for dialogs, form controls, responsive layouts, and rendering behavior.

[Skill](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md) · [License details](https://github.com/GoogleChrome/modern-web-guidance#license)

### Stitch Skills

Its code-to-design workflow extracts a self-contained interface and a design-system document before moving into visual iteration.

The useful lesson for an existing product is to understand its working interface and conventions before proposing a replacement.

[Code-to-design skill](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/code-to-design/SKILL.md) · [License](https://github.com/google-labs-code/stitch-skills/blob/main/LICENSE)

### Jakub Krehel's Skills

The interface review connects findings to observable behavior and ranks them by their effect on a task. Its motion guidance treats typing, row interaction, tab changes, and frequently opened menus differently from occasional transitions.

Productive UI uses the same emphasis on immediate response and complete task states when reviewing daily work.

[Interface review](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md) · [Motion](https://github.com/jakubkrehel/skills/blob/main/skills/better-motion/SKILL.md) · [License](https://github.com/jakubkrehel/skills/blob/main/LICENSE)

### Taste Skill

Taste establishes a deliberate visual direction and checks the rendered page at multiple viewport sizes.

Its company-website rules are especially useful when preparing the public presentation of a product: consistent edges, intentional imagery, and a coherent visual system.

[Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) · [License](https://github.com/Leonxlnx/taste-skill/blob/main/LICENSE)

### Impeccable

Impeccable gives a design pass a clear purpose: simplify, clarify, adapt, harden, or polish. Its current skill distinguishes persuasive and experiential surfaces from operational and reading surfaces.

Productive UI shares its preference for precision and familiar behavior in working interfaces, with particular attention to space consumed by controls and steps repeated through the day.

[Published skill](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/SKILL.md) · [Commands](https://github.com/pbakaus/impeccable#how-it-works) · [License](https://github.com/pbakaus/impeccable/blob/main/LICENSE)

### UI UX Pro Max

Its search workflow selects a narrow query around a product, component, or implementation concern. This is useful when an agent needs a specific layout, interaction, chart, or accessibility decision.

Productive UI keeps guidance focused on the current task and its input devices.

[Skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) · [License](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/LICENSE)

### Hallmark

Hallmark deliberately explores distinct design directions and inspects the rendered result. A fresh reviewer makes the final assessment.

Productive UI applies that independent look to the complete user task: finding the action, carrying it out, seeing the result, and recovering when something goes wrong.

[Skill](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md) · [License](https://github.com/Nutlope/hallmark/blob/main/LICENSE)

### Diagram Design

Diagram Design asks each node and connection to carry useful information. It removes structure that layout can already explain.

Productive UI extends this idea to interface layout: each persistent row of controls should earn the workspace it consumes.

[Skill](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md) · [License](https://github.com/cathrynlavery/diagram-design/blob/main/LICENSE)

### Apple Design Skill

Apple Design Skill routes a review to relevant platform guidelines and translates their terminology for the implementation framework.

Productive UI draws on familiar navigation, focus, selection, undo, and feedback behavior, adapted to the product's devices and existing visual language.

[Skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) · [License](https://github.com/dickwu/apple-design-skill/blob/main/LICENSE) · [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/)

## Decisions for working interfaces

The source projects serve different kinds of software. Productive UI resolves their competing defaults through the task being performed.

| Decision | Productive UI's rule |
| --- | --- |
| Screen-sized sections | Give the editor, table, queue, or chart the space its task needs. |
| Repeated secondary controls | Place them in the existing toolbar or beside the content they affect. |
| Transition duration | Keep typing, selection, and frequent navigation immediately usable. Add motion when it explains a change. |
| Dense desktop layouts | Preserve readable text, focus visibility, and usable targets while reducing redundant chrome. |
| Touch layouts | Size and space controls for touch; keep the active task usable when the keyboard opens. |
| Horizontal overflow | Fix accidental page overflow. Keep deliberate table or canvas scrolling reachable. |
| Visual variety | Explore alternatives when choosing a direction; maintain consistent behavior within the shipped product. |
| Before-and-after evidence | Use the same task, data, viewport, and starting state, then show the resulting behavior. |

## Attribution and reuse

This document credits the ideas that shaped Productive UI and links to the original projects for deeper reading.

When contributing material adapted from another project, identify its source, preserve its copyright and license notices, and describe the adaptation alongside the contribution.

Modern Web Guidance distinguishes its Apache-2.0 software from its CC BY 4.0 guide content. Apple Design Skill's HIG reference files contain Apple's wording; link to the relevant Apple guideline when discussing a platform requirement.

For Productive UI's own distribution terms, see [LICENSE](../LICENSE).
