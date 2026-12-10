# Current official source contracts: independent comparison

Read on 2026-12-10, after the product judgment was sealed. Candidate: `docs/reviews/v08/skill-refinement-453/candidate`. The source reads and their durable jobs are recorded in [SOURCE-READS.json](../../../../evidence/v08/actual-cold-464/SOURCE-READS.json). Complete copies of the principal contracts are retained privately under `.artifacts/actual-cold-464/official-contracts/`.

## Decision method

I judged each current package by the work its own entry contract promises, its required service or engine, and the candidate's concrete route to that work. I gave more weight to preserving the actual operation than to matching the upstream command name or style preference. A specialist engine, selected reference, licensed asset, or provider connection can remain a project dependency after its standing Skill is removed.

A replacement needs an entry route, necessary inputs, an actual output or operation, and a way to judge the result. A sentence about a topic earns less weight than a procedure that names the maintained consumer and its returned state. The comparisons below are source-contract judgments. My separately sealed Kanso judgment comes from operating the frozen candidate with the complete original workspace.

## 1. GoogleChrome / modern-web-guidance

**Current contract.** The [official main Skill](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md) routes client-side implementation through a focused capability query, retrieval of the complete applicable guide, and verification against the browser policy. It distinguishes a targeted change from a broad legacy scan. Its default support rule is Baseline Widely available, with the guide's fallback for newer features. The maintained npm CLI is the useful implementation dependency.

**Candidate route.** `references/platforms.md` gives a current CLI installation and search/retrieve route, exact-guide reading, support-policy decisions, and the actual keyboard/focus/dismissal replay. It limits legacy scanning to a requested broad modernization pass. `source-auditing.md` routes to it from implementation review.

**Judgment.** Remove the standing MWG Skill and retain the maintained CLI and guide corpus. The candidate keeps the consequential mechanism. I prefer its bounded capability lookup for an existing product to imposing a broad scan on every local correction.

## 2. google-labs-code / stitch-skills

**Current contract.** The [current README](https://github.com/google-labs-code/stitch-skills/blob/main/README.md) lists 16 skills in three packages and requires the Stitch MCP service. The [code-to-design](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/code-to-design/SKILL.md), [generation](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md), and [upload](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md) contracts distinguish v2 file/canvas/conversation operations from v1 screen and upload operations. Existing requests must be observed after a timeout. Build routes include React, React Native, shadcn, a React/Vite dashboard, and Remotion.

**Candidate route.** `stitch-workflow.md` covers capture plus DESIGN.md, current service-schema discovery, v1/v2 operations, single canvas placement, update/retrieval, timeout observation, and source implementation. It explicitly retrieves the selected official build recipe. `screen-outputs.md` carries the complete screen data and assets into controlled React Native code and an actually rendered walkthrough.

**Judgment.** Remove the standing Stitch instruction packages. Retain the authenticated Stitch MCP connection, official large/binary upload transport, selected build recipes, and the requested output runtime. The candidate has a concrete service route; the provider remains essential for remote generation and canvas operations.

## 3. jakubkrehel / skills

**Current contract.** The [collection](https://github.com/jakubkrehel/skills/blob/main/README.md) now includes domain craft, rendered reviews, change reviews, variants, component stress pages, width sweeps, Figma/image implementation, unattended improvement, and workflow tooling. [better-interface](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md) consolidates evidence from seven domain owners. [interface-review](https://github.com/jakubkrehel/skills/blob/main/skills/interface-review/SKILL.md) resolves base/head and classifies introduced, regressed, and pre-existing findings. [upskill](https://github.com/jakubkrehel/skills/blob/main/skills/upskill/SKILL.md) reads project session history and the project record, counts recurrence and recovery cost, proposes mechanisms, then builds the selected tooling.

**Candidate route.** `review.md` covers actual base/head differences and affected consumers. `source-auditing.md` retrieves selected accessibility and viewport methods. `design-systems.md` covers editable Figma-to-code; `live-design.md` covers variants and source acceptance. The candidate's main workflow and reference routes provide no corresponding history-analysis and selected-tool-building procedure. A focused Markdown search also returned no `upskill`, `AFK`, or session-history route.

**Judgment.** Keep **upskill as an explicit specialist**. Productive UI can own the collection's everyday UI work. Removing the entire current repository would discard a distinct advertised workflow that the candidate does not route. This is the decisive exception to a complete nine-package removal.

## 4. Leonxlnx / taste-skill

**Current contract.** The [current Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) identifies itself as 2.5.1. It is a coordinated company-site production kit: business kind, copy, dealt palette/type/layout, photography and product imagery, motion, browser checks, and a finish gate. It needs Node 22+ and Chrome-family rendering. Its rules include large page sections and prescribed motion moments; those choices are substantial page-design commitments.

**Candidate route.** `brand-production.md` can acquire the complete maintained kit with its paths and license, read its current contract and selected recipe, run the actual dealers/checkers/gate, and use the established product task to resolve style conflicts.

**Judgment.** Remove the standing Taste Skill. Retain the whole selected kit when a company-site job warrants it, including its original scripts, assets, reference files and license. For Kanso's dense reading and writing work, the candidate's task-first ownership is preferable to importing a company-site section rhythm.

## 5. pbakaus / impeccable

**Current contract.** The [current source entry](https://github.com/pbakaus/impeccable/blob/main/skill/SKILL.src.md) routes named design commands, establishes product/design context, and distinguishes Persuade, Operate, Read and Experience surfaces. It links current playbooks for critique, audit, finishing, native adaptation, live variants and generation. The [README](https://github.com/pbakaus/impeccable/blob/main/README.md) describes a maintained detector, edit hooks and browser-based source acceptance.

**Candidate route.** `source-auditing.md` retains the official npm engine, rule listing, diagnostics, supported narrow policy exceptions and host-specific hooks. `live-design.md` retrieves current live references and handles generation, steering, acceptance, discard, failed mounts, manual-copy application, interruption and cleanup. The same route can acquire its new-work concept materials.

**Judgment.** Remove the standing Impeccable Skill. Keep its complete engine/platform package, selected playbooks, rule data and Apache-2.0 notice. Use the actual host contract for a requested hook. The candidate's route is appreciably more complete than a substitute CSS picker.

## 6. nextlevelbuilder / ui-ux-pro-max-skill

**Current contract.** The [current main Skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) defines separate design-system, domain and stack queries, requires checking match relevance, and supports persistent master/page decisions, preview, token export and optional design dials. Its search engine and local data carry the selection breadth. The first guessed source path returned 404; the actual main contract was then read successfully.

**Candidate route.** `design-systems.md` explicitly retains the official `scripts` and `data` directories together, queries them as a tool dependency, keeps the operation modes separate, and applies chosen tokens to actual content. Its own exporter also supports master/page token exchange; `platforms.md` binds implementation guidance to the project's actual stack.

**Judgment.** Remove the standing Pro Max Skill. Retain its Python search modules, full required data, chosen output and MIT notice. The candidate's smaller original catalog is supplemented by the maintained tool; the removal recommendation does not depend on pretending both catalogs contain identical material.

## 7. Nutlope / hallmark

**Current contract.** The [2.0 main contract](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md) uses material themes, the visitor's job, a first-screen review, render checks, and a fresh finish reviewer. It distinguishes non-waivable Floor, contextual Reflex and Finish rules. It also has a custom route and explicit redesign/audit modes. The [README](https://github.com/Nutlope/hallmark/blob/main/README.md) describes themes, licensed photographs and preservation of existing content/wiring.

**Candidate route.** `brand-production.md` retrieves current theme metadata, actual previews, tokens and licenses, plus selected anatomy/structure references. `source-auditing.md` retains the upstream static/rendered sloplint route and checks whether rendering actually ran. The candidate's primary workflow independently requires same-content compositions and a fresh reviewer.

**Judgment.** Remove the standing Hallmark Skill. Keep acquired theme/structure material, licenses, chosen imagery and provenance, and sloplint plus its render dependencies when used. I prefer the candidate's ordinary-work criterion for this app over making the site's first screen the decisive unit.

## 8. cathrynlavery / diagram-design

**Current contract.** The [2.6 main contract](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md) covers editorial HTML/SVG, type selection, semantic patterns, project profiles, connector geometry, native-source import, motion, and SVG/PNG/PDF exports. Its selected type and primitive references carry detailed conventions; its check/render/export scripts make those conventions operable.

**Candidate route.** `publication-diagrams.md` acquires the current catalog, selected type references, shared primitives, profile/output rules, import guides and maintained tools. `diagram-import.md` separately preserves native source records and uses official parsers/renderers. `diagrams.md` requires native editing, save/reopen and complete semantics. The publication route also names the exporter behavior relevant to offline SVG and tagged PDF.

**Judgment.** Remove the standing Diagram Design Skill. Retain selected upstream references, profiles, templates, geometry/check/export tooling, optional MCP server, and the native consumers required by the actual source format. This is a maintained production route with explicit dependencies.

## 9. dickwu / apple-design-skill

**Current contract.** The [current main Skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) reads relevant HIG pages before review, translates to native and cross-platform frameworks, and combines accessibility, platform behavior, craft, interaction and writing. It routes specialist topics such as payment controls, materials, adaptive displays, widgets and live activities. Its repository also includes historical design material and Portuguese-copy guidance.

**Candidate route.** `apple-guidance.md` supplies current topic retrieval, complete article caching, official framework sources, platform/runtime boundaries, source-to-control audits and actual native operation. `platforms.md` routes native text, keyboard, menus, windows and navigation into that process.

**Judgment.** Remove the standing Apple Design Skill for this user's English/Traditional Chinese product-design work. Retain current official Apple HIG/framework articles and relevant native SDKs, simulators/devices and controls. Acquire a specific historical reference when the brief explicitly chooses a historical style; keep it labeled as historical material.

## What this comparison changes

The candidate is a credible primary product-design instruction owner because its deeper routes name real consumers, returned states and continued work. Its strongest distinction is making saved output, unfinished work and recipient continuation part of design quality.

The nine repositories are not nine interchangeable style lists. Eight can leave the standing Skill inventory while their useful implementation dependencies remain available. Jakub's current `upskill` workflow is the concrete retained specialist. My recommendation is therefore **install Productive UI, make it primary, remove eight standing packages, retain that explicit specialist, and do not describe the resulting inventory as a complete one-Skill replacement of all nine current packages**.

See [SKILL-DECISION.md](SKILL-DECISION.md) for the exact retained-dependency inventory and final binary decisions. No provider operation, installer, hook, or new product runtime was executed during this source comparison.
