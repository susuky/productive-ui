# Independent source review 450

**Decision: 85/100. Install Productive UI as the primary product-design engineering Skill. Do not uninstall all nine specialist Skills.**

The first decision is fixed in [FIRST-DECISION.json](FIRST-DECISION.json). This review evaluates the 60-file proposed installation at `docs/reviews/v08/skill-refinement-445/candidate`, as inspected on 2026-12-10. No previous review grades were consulted. The evidence consists of candidate source, current primary competitor source and numerical analysis of declared colors.

## Can an engineer without a design background produce excellent UI/UX?

**Conditional yes.** The candidate takes responsibility for design decisions and turns an ordinary request into a concrete working object, a useful next action and an observable completed result. An engineer does not need to invent a visual vocabulary or select a design system first. Its interaction guidance is particularly strong: preserve authored text and selection, distinguish submitted values from newer drafts, keep native editing behavior, recover from real failures, reopen actual saved results and carry work across surfaces.

For ordinary product applications, I would choose this Skill over a collection of disconnected aesthetic checklists. It is unusually clear about why an interface exists and how an agent should prove that the changed experience works. A complete implemented workflow can therefore become excellent.

My remaining reservation is the consistency of exceptional visual results across brand sites, native apps, specialized diagrams and dense tools. The material generator narrows content to a common record model; the visual process still depends heavily on the implementing agent's composition judgment; several specialist production workflows remain partial integrations. These are practical constraints on the first result a novice engineer will receive.

This is a source-quality score. This review performed no product build or visual test.

## Absolute grade

| Dimension | Score | Reason |
|---|---:|---|
| Novice task ownership and activation | 18/20 | Clear brief inference, autonomous design decisions and scope-sensitive entry routes. |
| Interaction and frontend reasoning | 19/20 | Excellent attention to real editing, asynchronous updates, recovery, continuity and native behavior. |
| Visual craft and originality | 16/20 | Strong composition prompts and reference use; less concrete variety in the generated starting material. |
| Implementation materials and defaults | 15/20 | Useful token/CSS/preview pipeline, with a concrete control-boundary defect and a narrow default data shape. |
| Verification discipline | 9/10 | Requires operated states, rendered evidence and actual outcomes; avoids converting a single audit score into a quality verdict. |
| Specialist coverage and maintenance | 8/10 | Good current-source routes; some upstream production and asset contracts are incomplete. |
| **Total** | **85/100** | Strong primary instruction package, with specific repairable gaps. |

## Would I uninstall each competitor?

The decision concerns replacing the installed instruction package for its UI/UX role. Keeping a maintained CLI, asset collection or source reference as a project dependency is acceptable. Dependencies are judged by whether the candidate actually routes and supplies their necessary workflow.

| Competitor | Decision | Reason and applicable condition |
|---|---|---|
| **googlechrome/modern-web-guidance** | **Yes** | The candidate's platform route uses current capability search/retrieve and the maintained legacy-review route. Keeping the official CLI preserves the core value. This decision covers modern web UI guidance; extension-specific engineering is a separate workload. [Primary source](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md). |
| **google-labs-code/stitch-skills** | **Conditional** | Yes for current Stitch generation, project/design-system handling and screen-to-component handoff. I would retain the collection when its dedicated framework/build utility workflows are routine. The candidate handles current v1/v2 service shapes carefully; it has not supplied the whole specialist production collection. [Generation](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md), [React implementation](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md). |
| **jakubkrehel/skills** | **Yes** | For general product UI craft, implementation and review, the candidate covers the needed domains and gives stronger task continuity. Jakub's precise craft recipes remain useful references; the candidate already routes focused accessibility and viewport methods. [UI craft](https://github.com/jakubkrehel/skills/blob/main/skills/better-ui/SKILL.md), [interface review](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md), [viewport work](https://github.com/jakubkrehel/skills/blob/main/skills/viewport-audit/SKILL.md). |
| **Leonxlnx/taste-skill** | **No** | For recurring branded-site work, I would keep its coordinated production kit. Candidate `references/brand-production.md` explicitly adopts the `types`/`css` material route, plus selected recipes. Taste also coordinates page-kind planning, layout dealing, actual imagery, asset-family markup, motion fragments and a finish workflow. The selected dependency route does not carry that whole production path. [Primary source](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md). |
| **pbakaus/impeccable** | **No** | I would retain its complete interactive live-variation workflow. Candidate `references/live-design.md` provides CSS alternatives, literal source proposals and compiler-backed Svelte structures. The current upstream workflow additionally owns persistent live events, framework-aware wrapping, coarse parameters, accept/discard and source cleanup. Its broader new-work production is also more specialized. [Live workflow](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/live.md), [new-work workflow](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/new-work-world.md). |
| **nextlevelbuilder/ui-ux-pro-max-skill** | **Yes** | Keep the official Python scripts and data as a tool dependency. The candidate explicitly routes domain/stack search, design-system generation, tokens, preview and persistence, while adding stronger implementation and task verification. That preserves the inspected catalog/tool value without requiring a second instruction package. [Primary source](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md). |
| **Nutlope/hallmark** | **Conditional** | Yes for acquiring complete theme references, previews, tokens and licenses and using them in ordinary product UI. I would retain Hallmark for frequent branded-site work needing its full material-to-page-structure workflow. Its macrostructure recipes materially extend theme selection. [Primary source](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md), [macrostructures](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/macrostructures.md). |
| **cathrynlavery/diagram-design** | **Conditional** | Yes for static publication diagrams using the selected type references and prepared tools. Retain it for animated explanatory diagrams until preparation includes the required motion template and references. The current subset omits a dependency that the acquired self-checker explicitly reads. [Primary source](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md), [animation](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/references/animation.md). |
| **dickwu/apple-design-skill** | **Conditional** | Yes for source-cited native implementation questions and task-driven HIG review. Retain it for recurring specialist Apple source audits and an immediately available broad offline corpus. The candidate has useful live-source reads, caches and framework routes; the competitor has more directly packaged specialist audit recipes. [Primary source](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md), [code audit](https://github.com/dickwu/apple-design-skill/blob/main/references/code-audit.md). |

**Result: three Yes, two No, four Conditional.** The separate [REPAIR-PLAN.md](REPAIR-PLAN.md) identifies the smallest capability changes that could support a later replacement decision.

## Concrete blockers

### B1 — Generated empty text inputs have insufficient identifying boundary contrast

**Source finding; high priority.**

The source chain is direct:

1. `data/design-catalog.json` supplies the original twelve style palettes.
2. `scripts/material-system.py` copies each palette's decorative `border` into the generated color roles unchanged. It derives `raised` by blending the background toward its light/dark ground.
3. `assets/production.css` assigns that same border to `.pui-control`, with `--color-raised` as the fill.
4. The generated `input#sample-field` is initially empty and has no placeholder. Its dialog uses `--color-background`.

For every style, the border is below 3:1 against both its inner fill and the outside dialog background. The fill itself is almost the same color as the outside background:

| Original style | Border / dialog background | Border / input fill | Fill / dialog background |
|---|---:|---:|---:|
| field-notes | 1.275 | 1.415 | 1.110 |
| ink-lab | 1.293 | 1.376 | 1.065 |
| clay-shelf | 1.406 | 1.676 | 1.192 |
| night-observatory | 1.636 | 1.684 | 1.030 |
| signal-red | 1.387 | 1.446 | 1.043 |
| coastal-index | 1.259 | 1.385 | 1.100 |
| carbon-workshop | 2.138 | 2.353 | 1.100 |
| botanical-ledger | 1.329 | 1.480 | 1.114 |
| electric-type | 1.433 | 1.635 | 1.141 |
| museum-card | 1.392 | 1.503 | 1.080 |
| cobalt-civic | 1.360 | 1.472 | 1.083 |
| saffron-table | 1.319 | 1.449 | 1.098 |

These ratios were computed from the declared opaque sRGB values using relative luminance; they are not screenshot measurements. W3C's [non-text contrast explanation](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) requires 3:1 for visual information needed to identify controls and explicitly illustrates empty text-input boundaries. The relevant finding is the editable region's identifying cue, not every decorative divider or text-labeled button border.

The standalone `scripts/audit-interface.mjs` checks text contrast and several control properties but contains no non-text control-boundary contrast check. A clean report from this helper would therefore not address this default.

**Repair:** introduce a distinct essential-control boundary role in the existing generator and consume it in the existing control CSS. Preserve the softer decorative rule color. Verify the empty input in the existing component preview for all twelve original styles.

### B2 — The materialization entry route imposes a narrow working-object shape

**Design risk inferred from source; medium priority.**

`references/design-systems.md` routes every new app or cross-screen redesign through materialization. `scripts/material-system.py` accepts `feature`, `split` or `stack`, then generates the same record collection/detail structure and the same title, details, value and state editing fields.

The broader instructions correctly demand actual content and materially different compositions. The generator still supplies a powerful default: a four-field record editor. A document, time-based plan, comparison matrix, spatial model or transaction can lose its defining structure if the implementing agent treats this preview as the product scaffold. The supplied `first_action` documents intent but does not change that interaction model.

**Repair:** retain this preview for collection/detail products; make the route conditional on the actual working object. For other shapes, generate tokens and materials without making this particular record editor the mandatory next screen. Represent the supplied action and deciding fields in whichever actual slice is built.

### B3 — Prepared diagram tools omit the canonical animation template

**Current dependency mismatch; medium priority.**

`scripts/diagram-workspace.py` downloads a fixed tool list, shared reference list and selected diagram-type references. It does not download `assets/template-motion.html` or `references/animation.md`.

Current upstream [self_check.py](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/scripts/self_check.py) sets `MOTION_TEMPLATE` to that asset and reads it when a controller script is present. Its canonical-controller loader raises an error if the template is absent; the script check records that error. The current [animation reference](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/references/animation.md) requires the template's controller.

Thus the preparation route is complete enough for its inspected static path but leaves the animated publication path without a declared required asset.

**Repair:** add the selected motion route's assets and references to the existing preparation manifest, preserving upstream relative paths. Use the acquired canonical template and exercise the actual generated animated diagram.

### B4 — The selected external routes omit parts of two specialist production workflows

**Replacement blocker; medium priority.**

Taste's broader production path and Impeccable's interactive live workflow account for my two No decisions. Candidate `references/brand-production.md` and `references/live-design.md` are the specific entry points to extend. The useful change is to make the selected maintained workflow directly usable through those routes, with its actual assets and executable entry point. Adding more general advice about originality or polish would not recover the missing capabilities.

## What should be preserved

The candidate's strongest feature is its ownership of ordinary work: select the right object, make its relevant facts visible, keep the person oriented, edit safely through real application behavior, and deliver a result the recipient can use. Its requirements for native editing, draft continuity, saved-value identity, direct source mapping and recipient readback are worth preserving.

The staged reference routing is also good. It generally loads the relevant domain and returns to implementation, instead of turning the entire reference library into one giant prompt. Upstream sources are used as maintained tools and methods. This is a sensible architecture; the repair work should complete concrete routes and defaults.

The visual A/B requirement compares the same content, real actions and active states. Keep that criterion. Changing a palette or reordering the same generic preview should not be counted as the required compositional alternative.

## Evidence and inspection record

- [First sealed decision and numerical grade](FIRST-DECISION.json)
- [Exact candidate inventory, inspected paths and primary source URLs](../../../../evidence/v08/source-cold-450/inspection.json)
- [Control-boundary arithmetic and all twelve color records](../../../../evidence/v08/source-cold-450/control-boundary-contrast.json)
- [Minimal repair plan](REPAIR-PLAN.md)

The inspection manifest distinguishes the complete 60-file inventory from the 32 candidate paths whose instruction or source content was inspected. Competitor default-branch source was retrieved directly through GitHub APIs; no search-result ranking was used.
