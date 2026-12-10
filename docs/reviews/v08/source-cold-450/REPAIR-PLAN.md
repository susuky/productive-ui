# Repair plan after the sealed source decision

This plan follows the fixed 85/100 decision in [FIRST-DECISION.json](FIRST-DECISION.json). It identifies concrete changes for the next candidate. No candidate source was edited during this review.

Paths below are relative to the proposed Skill root. Use the existing generators, routes and maintained upstream tools. The purpose of each change is to recover an identified production capability.

## 1. Correct the generated controls first

**Edit:** `scripts/material-system.py`, `assets/production.css`; add the relevant observation to the existing generated-preview review route.

The palette's decorative rule color currently becomes the empty text input's identifying border. Give essential control boundaries their own role, or directly use an existing suitably contrasting semantic ink for that border. Keep decorative dividers at their present softer value.

The generated role must satisfy 3:1 against the actual adjacent input fill and dialog background for all twelve supplied styles. The empty, unfocused field is the decisive initial state. The current hover rule changes the border, so a pointer resting over the field would hide the defect being checked.

**Minimum observed completion:** use the existing component dialog in each of the twelve original styles, move the pointer away, inspect the empty field's actual computed colors and rendered cue, then focus and enter text. Keep the exact style and state with each result. Use the source arithmetic already recorded in [control-boundary-contrast.json](../../../../evidence/v08/source-cold-450/control-boundary-contrast.json) as the baseline.

There is no reason to build a general visual-testing framework for this repair. A focused correction to the existing material generator and its existing preview is sufficient.

## 2. Make the record-model preview conditional

**Edit:** `references/design-systems.md`, the materialization section of `references/brand-production.md`, and the preview entry in `scripts/material-system.py`.

The current entry makes a collection/detail editor with `title/meta/value/state` the required materialization exercise for every new app and cross-screen redesign. Keep that useful demonstration for products whose actual object has that structure.

Make token/CSS generation usable without entering the record preview. Select the record preview only when the real brief calls for a collection/detail object. For other objects, apply the emitted material directly to the actual representative product slice. Treat `first_action` as an action that the chosen slice must perform, not just prose written into DESIGN.md.

**Minimum observed completion:** build one collection/detail flow and one genuinely different object flow, such as an annotated document or a time-based schedule. The second flow should retain its own deciding information and direct manipulation. Compare two substantive arrangements of the same real content, then complete the named first action. The pass condition is correct object/action representation; it does not require adding more universal preview templates.

## 3. Taste — the current No and the smallest credible replacement route

### What is missing

The gap is in `references/brand-production.md`, whose current selected tool path uses `start.mjs types` and `start.mjs css`. It can acquire an individual layout or motion recipe but does not own a connected page-production sequence.

Current Taste coordinates these concrete parts:

- `assets/starter.html` and `assets/layout/deal.mjs` for actual page structure.
- `scripts/start.mjs` plus `library/type.json` and `library/palettes.json` for type/material output.
- `scripts/photos.mjs`, selected asset-family references and the corresponding local assets for actual imagery and attribution.
- `scripts/moments.mjs` plus the selected in-page motion fragment where the brief benefits from it.
- Its page-level checks and finishing route, tied to the actual output page and build root.

[Current main workflow](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) · [current material tool](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/start.mjs)

### Minimum change

Extend the existing branded-site branch to acquire a complete **selected production kit** into the existing project tool cache, preserving its referenced files and license. An agent following that branch should be able to go from the actual company/place/product brief to a page structure, local assets, real copy and working primary action without discovering the rest of the kit from scratch.

Use the actual upstream page-kind and asset recipe, with the candidate still choosing the suitable composition. No new top-level rule requiring random choices, mandatory motion on every page, additional user preference rounds or a second installed Skill is needed.

Make the entry explicitly choose between the current lightweight material-only use and this complete page-production route. Do not call a palette/type import the completed production route.

**Minimum observed completion:** from a fresh project, produce one photo-led company/place page with actual assets and a working primary action, and one software/product page with a different organizing structure. Verify the local asset references, mobile composition, chosen motion behavior and the resulting action. This is the point at which I would reconsider the No for recurring branded-site work.

## 4. Impeccable — the current No and the smallest credible replacement route

### What is missing

The gap is in `references/live-design.md` and the limited `detect`/`hook` integration in `references/source-auditing.md`.

The candidate's literal source proposal is valuable. The current upstream live workflow additionally supplies an actual session protocol:

- Boot against the correct existing app root and served route.
- Deliver framework-aware structural variants to a selected component.
- Expose coarse live parameters that the selected variant actually consumes.
- Accept or discard the displayed variant and turn acceptance into permanent source.
- Resume unfinished work from the session journal.
- Finish the source cleanup after a temporary wrapper-based acceptance.

[Current live workflow](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/live.md) · [current launcher](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/scripts/impeccable)

### Minimum change

Add an explicit advanced-live branch to the existing live-design route. Resolve the maintained **engine/launcher that supports the live commands** as a project tool dependency, and retain its current live/setup reference files. The inspected candidate's JavaScript `detect` command path does not establish that the same executable supplies this whole session.

Use the upstream session implementation rather than recreating its event journal, framework adapters or parameter UI. The route must name the actual boot, event, accept/discard, resume and cleanup actions from the installed version's returned contract. Keep the candidate's simpler source-edit path for an ordinary local change.

For full branded new-work replacement, also expose the maintained concept/material source through the existing brand route when that capability is selected. The candidate can keep its own autonomous comparison process; the useful addition is access to the concrete visual material and its implementation contract.

**Minimum observed completion:** operate a real component through selection, structural alternatives, a coarse parameter change, acceptance and page reload; confirm permanent source reproduces the accepted result. Repeat once through discard. Interrupt and resume the same session. Use a non-Svelte framework-supported target for at least one case, because the candidate already has its own Svelte route.

These observations recover the decisive missing capability behind the No. The first decision remains fixed until a separate review of the changed candidate.

## 5. Stitch — Conditional to Yes

**Edit:** the last implementation/handoff branch of `references/stitch-workflow.md`; use existing `references/screen-outputs.md` where native or video delivery applies.

The current code-to-design, upload, generation and multi-page continuation routes are already substantial. The missing part of my repository-wide replacement decision is a clear branch into the specialized **build** recipes when the requested output calls for them.

Add a compact target table that resolves the current upstream React component, React/Vite dashboard and shadcn integration recipe as maintained references in the project tool cache. The dashboard route includes real query state and route structure; the component route includes the installed project's component primitives. Use the project's actual versions and architecture.

[React/Vite dashboard](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-vite-dashboard/SKILL.md) · [shadcn integration](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/shadcn-ui/SKILL.md)

**Minimum observed completion:** retrieve a real Stitch screen and design-system source through the connected service, implement it in the requested framework using an actual data-backed state, revise the existing screen once and carry the change back into source. Operate the resulting loading/error/recovery and primary action. This can remain one complete example; separate generic demos for every listed framework are unnecessary.

## 6. Hallmark — Conditional to Yes

**Edit:** `scripts/design-catalog.py` theme acquisition and `references/brand-production.md`.

Theme acquisition already retrieves the material correctly. Add acquisition of the **selected page-structure recipe** through the same route: `references/macrostructures.md`, the chosen `references/macrostructures/<id>.md`, and the structural guidance that recipe needs. The current upstream tree includes `references/anatomy.md` and `references/layout.md`; read only the needed parts for the actual page.

The current theme command can accept a selected structure or the brand route can retrieve it immediately after selecting the theme. A second catalog implementation is unnecessary. Keep material choice and content structure as separate decisions.

[Current macrostructures](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/macrostructures.md)

**Minimum observed completion:** take the same true content through two genuinely different selected structures, then build the stronger one with the already acquired material. Inspect the first screen, a deeper content state and the primary action on desktop and phone. A second theme applied to the same structure does not supply the missing capability.

This connects the existing theme/material path to the page-production capability that currently makes my answer Conditional.

## 7. Diagram Design — Conditional to Yes

**Edit:** `scripts/diagram-workspace.py` and the motion branch of `references/publication-diagrams.md`.

Add two paths to the current preparation output:

- `assets/template-motion.html`, fetched from `skills/diagram-design/assets/template-motion.html`.
- `references/animation.md`, fetched from `skills/diagram-design/references/animation.md`.

Keep `assets/` next to the prepared `scripts/`, because the already acquired `self_check.py` resolves the template relative to its package root. The standalone installed self-checker covers the structural motion contract.

The upstream repository-level `scripts/verify-motion.py` is a different path. It imports sibling `html_comments.py` and assumes the repository's `skills/diagram-design/assets` layout. It is not located at `skills/diagram-design/scripts/verify-motion.py`. The minimal package repair does not need to introduce that repository gate.

[Self-check dependency](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/scripts/self_check.py) · [motion reference](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/references/animation.md) · [repository motion verifier](https://github.com/cathrynlavery/diagram-design/blob/main/scripts/verify-motion.py)

**Minimum observed completion:** prepare a motion-capable type into a fresh output directory, use the acquired template for one complete explanatory diagram, operate Play/Pause/Previous/Next/Replay, inspect reduced-motion and complete static states, and run the acquired package self-checker. Export the complete figure and inspect the exported result. The missing-template diagnostic should disappear because the actual required file is present.

## 8. Apple Design — Conditional to Yes

**Edit:** `references/apple-guidance.md` and the relevant focused records in `data/apple-guidance.json`. Extend `data/apple-frameworks.json` only when a specific native control mapping is missing.

The existing script already has real `--cache-dir` and `--offline` behavior. Reuse it.

Add a source-audit branch for the concrete app capabilities in the project. The inspected competitor's `references/code-audit.md` supplies useful source patterns; payment marks/native payment controls are a clear example. Read the applicable current Apple source, identify the actual framework control, inspect that code and exercise it in the supported runtime. Store a focused review action with its official source rather than a generic instruction to follow HIG.

For an installation expected to work offline, prime the article cache for its stated review scope before the offline session. A broad offline HIG-review installation can populate the existing topic index through the same per-topic cache operation; it does not need a new cache format or fallback mechanism. Deliver the populated source directory with that configured installation.

[Competitor code-audit route](https://github.com/dickwu/apple-design-skill/blob/main/references/code-audit.md)

**Minimum observed completion:** inspect one actual native/framework-specific source finding and its corrected control, then repeat source lookup offline for foundation, platform and capability topics from the prepared corpus. The returned article text and source citation must be available during the offline review.

That combines the candidate's strong live/framework lookup with the specialist source-audit and readily usable corpus capability behind the Conditional.

## Review boundary

The changes above are prioritized by the missing capability, not by a target score. A later review should assess the changed source and the actual resulting workflows. Keep this plan, the original grade and its first replacement decisions intact.
