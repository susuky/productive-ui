# Morrow Press — Skill adoption and scope conclusion

## Decision

**I would not use Productive UI as the sole design Skill for this product in its current delivery state.** I would continue using it as the primary design-and-engineering workflow while accepting the product through an independent original-data journey. The immediate acceptance condition is a repaired original-art contact edit that preserves the full job through Save, reload, export and restore.

**This frozen product does not meet the world-class novice-operator target.** Phase 1 remains sealed at **62.5/100**. Its visual craft, native workspace transfer and genuine offline continuity are strong. A routine metadata edit corrupts an imported original-art reference and leaves a novice at a raw JavaScript error with a blank editor.

**I would not globally uninstall all nine upstream skills on this evidence.** Their official scopes include current browser-platform guidance, Stitch service workflows, brand/asset production, live review tooling, framework-specific design systems, native diagram import/export, and Apple platform review. This cold review exercised a static local print-production workspace. Keep specialized capabilities available for the tasks that invoke them; load overlapping general design guidance deliberately.

These are adoption decisions from the observed result and the documented scopes. No alternative skill was executed, scored, ranked, or assigned an assumed output quality.

## Phase boundary and exact input

Phase 1 was sealed at 2026-12-07T13:09:34.504171Z before this Skill/source reading. The first and final scores, weights, source record and findings are in:

- `docs/reviews/v08/morrow-cold-194/phase1-sealed.md`
- `evidence/v08/morrow-cold-194/phase1-seal.json`
- `evidence/v08/morrow-cold-194/source-record.json`

The exact five product files were copied before interaction to `source-frozen/`. The source record identifies repository HEAD `7ce00d82026fb25b0d0c7f90f6d12115aa6a9324` and the unmodified product entry. The complete original brief, both SVGs, native input and every native download remain in the same evidence directory.

After sealing, the current installable Productive UI bundle was copied to `skill-read-snapshot/`. The read began with `SKILL.md`, followed by Interaction, Frontend engineering, Refinement and Evaluation. The timestamp and boundary are in `phase2-read-start.json`. No previous product review or previous scores were used to alter the sealed judgment.

## What reading the source explains

The observed failure has a direct local cause in the frozen implementation:

| Source location | Behavior |
|---|---|
| `index.html`, Details form | Artwork options are fixed to `seed`, `repair`, `table` and `river`. |
| `app.js`, `details()` | It assigns the imported job's `tide-original` key to that select. No matching option exists, so the select value becomes empty. |
| `app.js`, Details submit handler | It copies every Details value, including empty `art`, into the cloned job during a contact-only edit. |
| `app.js`, `draft()` | It persists the resulting draft before rendering it. |
| `app.js`, `imageURL()` | It resolves the empty artwork key, then a missing `seed` fallback, and invokes `replaceAll` on undefined. Rendering throws before the dialog closes. |

This explains why the contact value was applied although the dialog stayed open. It also explains why Save/reload later failed. The original native import was valid and its complete export/restore worked before this ordinary edit.

The repair should preserve the current native artwork key during unrelated edits, populate the selector from actual workspace artwork, and keep the mutation and its usable rendered result coherent. The existing cold failure is the focused acceptance path; another broad checklist is unnecessary.

## The Skill already names the right responsibilities

Productive UI's core asks the agent to own the task from a plain-language brief, choose the visual direction, build an end-to-end slice, perform an autonomous improvement before handoff, and replay adjacent states with original long content. It specifically calls for data identity, drafts, native export contracts, saved/reopened records and independent cold review. The reference shelf includes modern frontend work, native platform guidance, brand production, Stitch and diagrams.

The Interaction chapter says that metadata edits should retain relationships and that failed actions should preserve input and present a next action. Frontend engineering asks for complete native transfers and whole-browser/server-off offline reopening. Refinement prioritizes observed correctness defects before further polish and asks for a real task gain. Evaluation keeps failed task gates visible alongside visual quality.

The Morrow result follows many of these instructions: distinctive composition, actual controls, quantity decisions, saved-versus-pending review, complete native transfer and offline continuation. The custom-art edit missed the instructions' central requirement to preserve untouched relationships. The useful improvement is to make the original-data acceptance journey decisive in practice, including an ordinary edit after restore. Adding another paragraph about being careful would not repair this path.

## What is evidenced

| Claim | Observed result |
|---|---|
| Strong first impression and visual craft | Yes: first impression4.5/5, craft4.5/5, inspected on desktop, phone and active dialogs. |
| A complete supported print-job decision | Yes: quantity Compare, price/sheet consequences, Draft→Ready, notes, Save/reload. |
| Native Unicode editing | Yes: complete original long notes survive native Undo/Redo and the first Save/reload. |
| Saved and pending native transfer | Yes: direct equality of complete objects, ordered jobs/IDs, drafts and full original SVG strings after independent empty-profile restore. |
| Whole-browser/server-off continuity | Yes: old browser disconnected, server refused24406, new about:blank context was offline before navigation, service worker loaded the app, saved/pending work and full art remained usable, offline keyboard Save/reload/export matched expected objects. |
| Original artwork through ordinary metadata editing | Failed: contact-only Apply overwrites the original artwork key with an empty value and breaks loading. |
| Novice original-art intake | Weak: the offered native format accepts original artwork, while the normal Details control exposes only demo artwork and no file intake. |
| Phone/short viewport and actual Chrome zoom | Main task succeeds after recovery; actual200% is verified by native Chrome setting and changed CSS viewport/DPR. |
| Strict2× text | Main task succeeds with measured text enlargement; the initial status-filter text clips vertically. |
| Autonomous production of these gains | This review observed the frozen result. It did not operate the builder or read earlier product versions. The Skill defines an autonomous improvement procedure; the reviewed run does not establish its repeated execution. |
| Sustained world-class novice delivery | The current artifact fails the fixed acceptance gate. The next evidence is an original-art intake/edit/reopen journey completed from an ordinary novice brief and independently operated after delivery. |

The independent reviewer authored the operator records and art before inspecting the app. Using the offered native format then revealed the difference between a complete transfer and a fixture-bound metadata editor. That distinction is the highest-value finding from this review.

## Nine official upstream scopes

The following scope declarations were read directly from the official repositories on 2026-12-07, after the Phase1 seal. They are a capability map for the uninstall decision.

| Official repository | Relevant declared primary scope | Decision implication |
|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Searchable current web-platform guidance, browser compatibility, native forms/dialogs/popovers, CSS, performance and accessibility. | Keep available when browser support or a newer platform API affects an implementation. Morrow's offline success does not exercise that maintained guidance workflow. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Stitch MCP workflows: screen generation/editing/variants, design-system extraction/upload, code-to-design, React and React Native conversion, Remotion and supporting tools. | Keep for actual Stitch project operations. The print workspace did not call Stitch or carry a design through that service. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Focused UI, motion, typography, color, accessibility, layout and writing skills; component stress/state/variant workflows and autonomous project improvement. | There is substantial conceptual overlap. Consolidate a project's default guidance if desired while retaining specialist workflows that its work uses. No output superiority follows from this scope map. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Company-site art direction, asset/layout systems, real photographs and brand icons, browser-based consistency/performance/finish checks. | A local production app has not exercised its brand-site asset pipeline. Keep it available for that work until the intended replacement route is actually operated. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Directed design/refinement commands, critique/audit, deterministic detector, edit hooks and CI, live browser variants, and platform-aware review paths. | Productive UI has related instructions and scripts. The operational equivalence of these tool workflows was not tested here, so global removal has no supporting task evidence. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable design styles, palettes, type pairings, charts, industry rules and design-system generation with framework-specific guidance. | Keep the searchable catalogue and stack-specific route when those are used. Morrow exercised one plain web implementation. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Material/theme-led page creation, custom direction, real-product/asset capture, redesign/audit, rendered lint and cold review. | Broad visual-workflow overlap exists. The current Morrow result provides no executed evidence for replacing that complete page/asset/check workflow globally. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Branded self-contained HTML+SVG diagrams, diagram type selection, native import/export and geometry/check/render tools. | Keep for actual diagram production until the required native edit/export journey is demonstrated by the chosen replacement. Morrow's artwork viewer is not a diagram authoring workflow. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | Apple HIG-based mobile/desktop review, platform conventions, accessibility, interaction/copy and framework-specific fixes for native and cross-platform apps. | Keep for Apple-targeted work. This browser print workspace did not exercise native platform conventions or those framework-specific checks. |

The appropriate consolidation unit is the task a capability serves. Productive UI can be the common entry point for design work while a specialized tool remains available for a service, platform or output format. A global nine-skill uninstall would require actual acceptance of each relied-on specialized workflow; no ranking experiment is needed.

## Next acceptance result

The next useful delivery is small and concrete:

1. A novice can attach an original artwork from the existing Details area.
2. A contact/title/client edit retains that original's identity and bytes.
3. Pending review, Save, reload, export and an independent restore show the same complete record.
4. The failure route gives an actionable recovery through the existing workspace area.
5. A further autonomous improvement addresses an observed operator cost—such as reviewing only changed production-note passages—while preserving the product's paper/plum identity and all successful data/offline behavior.

An independent operator should then use fresh original records that the builder has not seen. The new review records the repaired path and the new gain beside this unchanged Phase1 report.

## Owned closure

The single managed driver process `3707d9ea756f47a4af3f5627f25b648c` / OS PID3505987 exited0 and was drained through byte94345. Owned server24406 is closed. Both inactive browser profiles were removed after native originals, failure states and final browser state were saved. Shared PID3307356 remained alive. Final disk use is68%.

Root executed the self-contained cleanup script in its already-running driver after the service rejected a new cleanup process for capacity. The exact result is `evidence/v08/morrow-cold-194/owned-closure.json`. Product source, actual Atlas, Kanso, Git state, databases, environment and backend were not changed.
