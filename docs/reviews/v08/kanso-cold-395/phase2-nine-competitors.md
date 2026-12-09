# Phase 2 — nine official comparison baselines

Reviewer 395. Sealed 2026-12-09 UTC, after the independent adoption criteria and ordinary brief, before reading frozen Skill 399. The original Kanso product score remains 88.75/100.

## Decision context

The exercise is an existing notes product with substantive content, attachments, history and pending work. The user wants a clear, distinctive daily tool across desktop and phones. The comparison therefore rewards useful product decisions, implementation quality and economical verification. A specialist can be excellent without being the default guide for this particular task.

The observations below come from official README and actual Skill/reference documents. The task-fit judgments are my inferences from those instructions. No competing package was installed or run. I did not use repository popularity or search rank.

## Nine comparisons

### 1. Modern Web Guidance

**Documented mechanism.** Starts with a short capability query, checks the returned guide's fit, then retrieves concrete and broader discipline guidance. It permits one rephrasing/category fallback, adapts patterns to the project's framework, and treats browser availability and fallbacks explicitly. Broad legacy scans are scoped to broad modernization work.

**My decision.** A strong first reference for current web implementation choices. Its main contribution is accurate, selectively retrieved platform guidance. For the Kanso brief, I would still need product priorities and visual direction from the primary design guide. Skill 399 should route implementation questions precisely and keep checks proportionate.

Sources: [README](https://github.com/googlechrome/modern-web-guidance), [actual Skill](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md).

### 2. Stitch Skills

**Documented mechanism.** Separates project design tokens from screen prompts and offers generation, editing and variations. The React handoff inspects screens, extracts tokens, divides components/hooks/data, then builds and verifies. Its phases include explicit gates and service/tool setup.

**My decision.** A concrete design-generation-to-code pipeline when Stitch is already part of the job. For this existing notes application, mandatory architecture choices and phase approvals would add cost. I would select it for its generation service and handoff, rather than as the quiet default for a small product revision. Skill 399 should achieve coherent iteration with fewer unrelated steps.

Sources: [README](https://github.com/google-labs-code/stitch-skills), [generate-design](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md), [react-components](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md).

### 3. Jakub Krehel Skills

**Documented mechanism.** The interface review coordinates domain-specific guidance, prioritizes accessibility, requires evidence for findings and limits broad reviews to a complete flow. The layout guide ties spacing to groups, favors shared alignment, uses content-driven breakpoints and explicitly considers text growth and narrow widths. Repairs favor removal, native behavior and reuse before new machinery.

**My decision.** A particularly strong review and correction system. It gives concrete reasons for small changes and avoids style preferences disguised as defects. The broad domain set requires selective reading. Skill 399 needs comparable precision while also making a coherent product direction from an ordinary brief.

Sources: [README/catalog](https://github.com/jakubkrehel/skills), [better-interface](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md), [better-layout](https://github.com/jakubkrehel/skills/blob/main/skills/better-layout/SKILL.md).

### 4. Taste Skill

**Documented mechanism.** Classifies company-site work, develops real copy/material, and deals a visual direction through a structured kit. It includes browser inspection, bounded finish rounds and checks for copy, consistency, layout and performance. Several composition and motion rules deliberately prescribe a strong presentation.

**My decision.** Clear art direction and a practical finish process for public-facing company pages. The notes-editor task values continuity, density and repeated use, so its company-site orientation is a weaker match here. Skill 399 should earn distinctiveness from the product's content and interactions without importing an unrelated presentation structure.

Sources: [README](https://github.com/Leonxlnx/taste-skill), [actual Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md).

### 5. Impeccable

**Documented mechanism.** Routes by the visitor's purpose: persuade, operate, read or experience. It gathers context selectively, preserves identity during refinement and distinguishes redesign. Operate guidance favors familiar affordances, restrained state colors, a compact type scale, structural responsive changes and motion that explains state. Its workflow includes rendered inspection and scoped iteration.

**My decision.** The strongest direct documentary competitor for this daily-product task: it gives a reason to choose familiar, task-centered UI while still demanding craft. Commands/context machinery have a cost, but the routing and fallback behavior address it. Skill 399 needs to demonstrate equally good choices in an actual revision.

Sources: [README](https://github.com/pbakaus/impeccable), [actual Skill](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md), [Operate reference](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/reference/operate.md).

### 6. UI UX Pro Max

**Documented mechanism.** Uses local product/style/type/color and stack guidance. It chooses a minimum search mode, detects the existing stack, checks whether returned recommendations fit and supports a design-system record with page overrides and token exports. Accessibility, touch, performance and responsive layout appear in its priority structure.

**My decision.** Useful breadth and practical artifacts, especially when offline/local recommendations are desirable. The agent still has to turn those recommendations into a coherent flow and choose which matter. Skill 399 should show that decision quality and continuity directly, rather than compete on catalog size.

Sources: [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [actual Skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md).

### 7. Hallmark

**Documented mechanism.** Separates materials from layout, supports themed or custom direction, preserves product truth and wiring, and includes rendered and fresh-context review. Its application branch explicitly omits marketing hero/section/reveal requirements, keeps familiar patterns and existing shells, and addresses compact type, controls, loading, URL state and recovery.

**My decision.** A serious application path exists; judging it solely by the landing-page examples would miss that. Its style rules and review records remain substantial. Skill 399 should match its working-product discipline and clear scope routing while making a smaller everyday workflow possible.

Sources: [README](https://github.com/Nutlope/hallmark), [actual Skill](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md), [App screens in flow reference](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/flow.md).

### 8. Diagram Design

**Documented mechanism.** Chooses a semantic pattern before a visual form and asks whether prose or a table would work better. It constrains nodes/edges, measures geometry, renders and inspects bounded revisions, and supports self-contained HTML/SVG with accessible and reduced-motion behavior. Imported content must retain its meaning.

**My decision.** Strong specialist guidance for explaining relationships or structures. It could help with a genuinely necessary Kanso diagram, but the ordinary brief does not require inventing one. Skill 399 should make an equally sound decision about when a visual representation improves the task and when it consumes attention.

Sources: [README](https://github.com/cathrynlavery/diagram-design), [actual Skill](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md).

### 9. Apple Design Skill

**Documented mechanism.** Selects platform and screen references, uses explicit measurements in critiques, and combines accessibility, conventions, craft, interaction and copy. Its improvement mode establishes product intent, materials and compact design choices. It tells cross-platform work to apply foundations without copying unrelated Apple conventions.

**My decision.** Strong for native-platform review and concrete craft corrections. Its usefulness for a web product depends on that platform adaptation. Skill 399 should provide similarly specific critique and design intent using web-native controls and behavior, without unnecessary reference reading.

Sources: [README](https://github.com/dickwu/apple-design-skill), [canonical actual Skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md). The nested Skill file points to this canonical root file.

## What the practical exercise must resolve

For this Kanso task, my closest comparison is the product-oriented judgment in Impeccable, the evidence and repair discipline in Jakub's review skills, and Hallmark's explicit application branch. Modern Web Guidance is the implementation reference I would most naturally consult for a current platform detail. The other packages have useful, identifiable specialist strengths.

The forthcoming Skill earns primary adoption if it turns the sealed ordinary brief into a working improvement, chooses a small set of valuable changes, and keeps its own instructions easy to apply. It earns sole adoption only if its own package gives sufficient UI/design direction through the actual result. The novice-world-class decision will come from the implemented experience and retained work under the already sealed thresholds.

I have not read Skill 399 or the changing main Productive UI Skill. No assessment of that package is implied by this comparison.
