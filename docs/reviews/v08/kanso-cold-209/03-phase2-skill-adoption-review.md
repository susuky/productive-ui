# Kanso cold-209 — Phase 2: daily Skill adoption judgment

Date: 2026-12-07 UTC. Reviewer: independent cold-209 reviewer.

## Decision

**I would use Productive UI as my sole daily UI/UX Skill and remove the overlapping always-on design instruction packages for my ordinary product work.** My daily work means building or improving a working website or application from a plain-language goal, then using it with realistic content. The strongest reason is its treatment of the complete working journey: visual direction, implementation, repeated use, native editing, durable work, and the next consequential improvement live in one workflow.

**I would give it to a novice who wants a world-class result.** The novice supplies the purpose and real constraints; the agent is assigned the design decisions, competing compositions, implementation, inspection and repair. In this review the exact Kanso product scored **94/100**, passed the independently frozen world-class rule, and earned a **Yes** for daily use. Those decisions were sealed before I read this Skill.

**It specifies autonomous product evolution within authorized build and improvement work.** After the first working slice, the agent must operate real work, identify the largest remaining repeated cost, and finish a useful improvement before handoff. Later improvement passes use recorded decisions and a new hypothesis. This is a concrete mechanism for improving an already good product.

The adoption decision concerns the daily instruction layer. A team that deliberately works in Hallmark's themed production system, Diagram Design's prescribed editorial style, a specialized Apple review practice, or Stitch's full plugin command suite has a concrete reason to keep that specialized package. The comparison below names those reasons. I would choose them for that work rather than load nine competing default design workflows into an ordinary notes-product task.

## Evidence and independence

Phase 1 was sealed at **2026-12-07T17:55:54.101721+00:00** in `evidence/v08/kanso-cold-209/053-phase1-seal.json`. Its report is `docs/reviews/v08/kanso-cold-209/02-phase1-sealed-product-review.md`. No score was revised in Phase 2.

The input was the immutable distribution `.artifacts/release-integration-202/kanso-dist-latest-stable`, observed script **/assets/index-Cxi0QbWP.js**, served through the existing native Kanso server into my own empty data directories. I used no product frontend implementation source. The original supplied native archive was preserved untouched and copied byte-for-byte into my evidence directory.

The official comparison sources are the current README and principal workflow Skill from each of the nine requested repositories, retrieved on 2026-12-07. Complete copies, their original URLs and retrieval times are retained under `evidence/v08/kanso-cold-209/phase2-sources/`; `source-manifest.json` has all 18 records. I personally read the nine main workflows. A source-reading assistant also checked four of those official projects, without product access. I opened the official pages myself and used the retained primary text for the comparison.

The product evidence measures one real Kanso workflow. The nine-package comparison describes their current documented workflows; this review did not build nine alternative Kanso implementations. The novice conclusion is an adoption judgment based on the observed result and on which decisions the current Skill assigns to the agent. Repeatability across different novices and product categories is an open empirical question for a broader experiment.

An orchestration inventory returned an unrelated completed builder summary after the Phase 1 seal. It supplied no evidence or scoring input here. I did not open other product reviews or follow review links appearing inside the shipping Skill references.

## The preserved product judgment

| Dimension | Frozen maximum | Earned |
|---|---:|---:|
| Orientation and daily focus | 12 | 10 |
| Capture and organization | 16 | 15 |
| Writing and revision | 20 | 20 |
| Reliability and continuation | 20 | 18 |
| Ownership and transfer | 16 | 16 |
| Small-screen and enlarged-text access | 10 | 10 |
| Visual craft | 6 | 5 |
| **Total** | **100** | **94** |

The separate first-glance judgment remains **8/10**. The world-class threshold was established before launch: at least 90/100 with no unresolved major task failure, data-loss path or serious accessibility obstruction. Kanso passed that rule for the workshop organizer's tested work.

My strongest positive observation was continuity. I could write and reorganize a long Traditional Chinese note, use native Undo/Redo, save, reload, and make the next edit. I could import the authored workspace through the real file chooser, find material, attach original files, choose a nested notebook and capture a field note at 320 pixels. The interface kept the main work readable at 390 and 320 pixels and at actual Chrome 200% zoom.

I then closed every owned Chrome context and the native runtime. A newly launched Chrome began at about:blank; connectivity was disabled before its first product navigation. Original work reopened offline. I edited an original reading note, used native Undo/Redo, created a new capture with a new attachment, and retained an unfinished capture with its own original file. The native export preserved those pending states.

An independently empty runtime and profile imported that export through the UI. The restored draft and its attachment survived. The restored original reading note accepted two subsequent real saves and reloads. After reconnecting the original installation, the offline work synchronized and reloaded with the expected content. All original attachment bytes in the compared stages survived.

These observations explain the daily-use Yes more strongly than a screenshot could. They are also exactly the kinds of ordinary work that the current Skill tells an implementing agent to examine.

### What keeps the result below 100

1. **Long automatic capture titles create repeated scanning cost.** Existing paragraph-like captures occupied five or six title lines and repeated their opening content in the preview. At 390 × 844, roughly four complete entries fit. My concise first-line capture was easier to scan. This is the largest remaining everyday cost.
2. **A transient cold-open warning contradicted the usable note.** The first original reading-note opening included a not-downloaded message and Retry while complete text was available and editable. Native edit/export results were correct. Reopening removed the warning, and an adjacent original interview did not show it. The evidence supports a transient misleading state.
3. **Offline package status briefly looked empty while settling.** Settings initially displayed 0.0 MB, then settled to the complete 58 MB package. The subsequent cold offline operation succeeded.

The complete reproduction steps, original observations and correction history remain in the sealed Phase 1 report. The Phase 2 recommendation does not erase any of them.

## Why the current Productive UI workflow earns adoption

### It starts with a useful result a novice can describe

The shipping `SKILL.md` asks the agent to translate a request into person and goal, next decision, useful first action, completed result, device and things that must survive. It assigns typography, composition, palette, interaction and implementation decisions to the agent. Questions are reserved for facts that change the product.

That is a good entry for the workshop organizer. They can say, “I keep workshop notes and reference files, capture observations outside, and need to resume and move everything later.” They do not need to know how to request semantic tokens, native undo history, an offline outbox or an export serialization model.

The Skill also distinguishes a local defect from a broad improvement request. A small repair inherits the existing visual system; a broad improvement includes visual direction and actual use. That gives an experienced agent useful scope without requiring the user to select a design mode. Source: shipping `SKILL.md`, “Take the brief, then do the work” and “Choose the entry point.”

### It makes visual ambition observable

For new work or a broad visual improvement, the agent must render two materially different compositions with the same real content and viewport, inspect normal-size and thumbnail views, choose the stronger relationship, and carry it through the active states. Art direction is tied to the actual object and task. A writing surface can earn character through document scale, quiet tools and precise selection; an operational interface need not acquire a promotional hero.

The typography reference starts with the longest common title, paragraph, control and relevant scripts. It explicitly considers CJK punctuation and actual text enlargement. That is particularly relevant to the remaining Kanso title-density issue: its long titles belong in the design specimen before repeating the list component. Sources: `art-direction.md`, “Make alternatives differ in structure”; `typography.md`, “Start with a real specimen” and “Make the typography feel finished.”

### It defines completion at the storage and continuation boundary

The frontend-engineering and interaction references require native editing, meaningful Undo/Redo, saved baselines, current keystrokes at explicit Save, independent restore, whole-browser offline restart and complete native record comparison. They also name unfinished capture text, destination, original attached files and unsubmitted forms as part of whole-workspace transfer.

Kanso's passing cases map closely to those instructions. The unfinished quick capture was especially persuasive: it retained its draft key, text, destination-related state, timestamps and attached 86-byte original through independent import and reconnect. The files documenting every changed field are `033-pending-to-restored-full-diff.json`, `045-pending-to-reconnected-full-diff.json` and `051-portability-field-summary.json`. Attachment audits `048-offline-to-fresh-media.json` and `050-offline-to-reconnected-media.json` retain the byte comparisons.

The comparisons include genuine normalizations: server attachment paths, source origin, export and synchronization times, defaults added to the new offline note, version records and collection order effects. No fields were dropped to manufacture equality. For daily adoption, preserving those distinctions matters: a user can tell which difference came from their edit and which came from the installation.

### It gives further improvement a purpose

The shipping main workflow, `refinement.md` and `quality-frontier.md` require the agent to preserve earned strengths, operate a demanding ordinary task, select a consequential remaining cost, state a hypothesis with a rejection condition and compare the same fixture afterward. The next pass should pursue a new observed gain.

For Kanso, the next strong hypothesis is precise: **a more deliberate title-and-preview relationship will let returning organizers recognize more notes in the first phone view without losing the complete captured text.** Compare the present paragraph-derived title with a concise derived title plus one useful excerpt, using the same original long Chinese captures. Inspect search-result recognition, full-value access, keyboard navigation, a new capture, Save/reload and native export afterward. Keep the current calm reading surface and working continuity.

That is an autonomous improvement the agent can discover without a novice saying “reduce vertical chrome” or “change the information hierarchy.” It is a proposed next iteration from the review evidence; I made no product changes.

## Current official workflow comparison

Each source below was read in its current official repository on 2026-12-07. The entries describe the main workflow and the concrete reason I would invoke it separately.

| Official package | Current workflow and distinguishing value | My adoption decision |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | Its main Skill requires an initial focused capability search, retrieval of the applicable specific and broad guides, then an implementation check. Broad modernization has a separate legacy-scan → verify → report → modernize flow; the scan covers a declared subset. Browser-support policy controls fallbacks. | Useful as a current web-platform reference and modernization tool. Productive UI already directs implementation through the installed stack and current primary documentation. I would use this source when a platform capability or modernization question warrants it; it need not govern the overall product task. [Main workflow](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/SKILL.md). |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | The current repository has design, build and utility plugins. Its generation workflow distinguishes MCP v2 and v1, supplies project/design-system context, observes long-running conversations after timeouts, handles targeted edits and variants, and retrieves actual files. | Keep its plugin workflow when the job is chiefly operating the complete Stitch command suite. For a working-product task, Productive UI's current Stitch chapter captures a real screen and DESIGN.md, recognizes both MCP generations, places v2 files on the canvas and returns the chosen design to the existing source. [Generation workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md); local `stitch-workflow.md`. |
| [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills) | The current better-interface workflow combines seven discipline reviews into one ranked, evidence-based report. It distinguishes change review, requires rendered evidence for runtime visual findings, deduplicates common causes, and prefers deletion, native controls and existing tokens before additions. Reviews are read-only by default. | Strong choice for a deliberately structured interface review or a team's change-review convention. For ordinary build/improve work I prefer Productive UI's continuous choose → implement → operate → improve responsibility. Its typography and review chapters cover my recurring needs. [Main review workflow](https://github.com/jakubkrehel/skills/blob/main/skills/better-interface/SKILL.md). |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Current 2.5.1 is a substantial production kit: classify the site, deal its composition/visual choices, prepare real assets and copy, arm a finish gate, build, run browser/consistency/performance checks, inspect frames and report remaining failures or waivers. Its rules strongly prescribe page rhythm, hero occupancy and visual treatment. | I would select it for its deliberate branded-site production grammar. Kanso benefits from task-led density, long reading and compact control placement; Productive UI makes those decisions from the work. The actual current Taste workflow deserves credit for production verification. [Main workflow](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md). |
| [Impeccable](https://github.com/pbakaus/impeccable) | Current 4.13.1 loads durable product/design context, distinguishes Persuade, Operate, Read and Experience surfaces, routes ordinary work and named commands, requires rendered inspection, and offers live variants, hooks and drift tooling. A narrow existing refinement can proceed without blocking on initial product documentation. | This has substantial overlap with a daily product workflow. I would choose one daily owner. I prefer Productive UI's explicit native content, offline continuation, transfer and successive-task requirements for this workload; its live-design chapter also provides source-backed variant acceptance. [Main workflow](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md); local `live-design.md`. |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Current guidance routes new direction through a generated design system, focused concerns through one domain query and implementation through the detected stack. It offers a large searchable style/palette/type/UX/stack corpus, persisted master/page overrides and token export. Existing master decisions receive explicit preservation rules. | Worth selecting when a searchable design catalog is the desired workbench. Productive UI has a smaller original catalog plus version-aware stack routes, real asset acquisition and token materialization. My daily priority is completing the user journey; catalog breadth alone would not make me keep another default workflow. [Main workflow](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md); local `brand-production.md`. |
| [Hallmark](https://github.com/Nutlope/hallmark) | Current 2.0 reads project material, establishes the page's job, chooses a supplied/custom/dealt direction, builds and reviews the hero before the page, then runs its rendered gate and fresh-context finish review. Named redesign and audit requests have dedicated routes; its main scope protects an existing design from automatic takeover. | Select it when its themed site-production system is the desired deliverable. Productive UI supports a broader daily app task and can acquire actual images from Hallmark's public Commons collection with provenance through its existing asset route. [Main workflow](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md); local `brand-production.md`. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Current 2.6 selects semantic behavior then one of 54 visual types, applies a branded editorial system and complexity budgets, checks geometry, personally inspects a rendered PNG and reports imported-content decisions. Its import route rebuilds editorial geometry from extracted meaning. | Select it when that authored diagram grammar is the intended result. Productive UI suits editable product diagrams: its readers preserve full native records, IDs, source text, bindings and native-renderer output, then review the actual supported geometry and export. The right choice depends on whether the task centers on editorial redrawing or continued native editing. [Main workflow](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md); local `diagrams.md` and `diagram-import.md`. |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | The current Skill routes a review through an Apple HIG corpus, platform/framework context and relevant topic files, then accessibility, conventions, craft, interaction and writing. Findings cite the opened file and heading and propose a framework-specific fix. It provides specialized review modes. | Select it for that HIG-centered review practice. Productive UI's current Apple route queries official topic URLs, reads live official Markdown, records applicability and framework availability, then specifies native runtime tasks such as maximum-text editing and two-window restoration. That is sufficient as my everyday route into current Apple guidance. [Main workflow](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md); local `apple-guidance.md`. |

Several current alternatives already have deep implementation or browser verification. My reason to consolidate is therefore the chosen unit of work: **the person's complete task and its continuation**, followed by a new useful improvement. This decision gives each activity a clear owner and reduces competing stylistic defaults.

## Conditions for the three Yes answers

### Sole daily UI/UX Skill

I would install Productive UI as the default and remove overlapping general design activations. I would keep the project's real framework, browser tools, native services and primary-source access. When a team explicitly requests one specialized package's artifacts or command workflow, I would invoke that route for the particular job.

The daily acceptance condition is a usable preview plus a completed real task and evidence for the consequential transitions. In Kanso, original media, pending captures, native history, narrow writing and cold continuation were those transitions. A different product should choose its own equivalent high-value transitions.

### A novice can get a world-class result

Yes, with an agent environment that can execute the current Skill: run the product, implement source changes, operate native controls, inspect actual screenshots and use isolated realistic data. The novice should provide the work and any material restrictions in ordinary language. The Skill supplies a concrete sequence that covers their missing design vocabulary.

A useful novice prompt is: “I organize small workshops. I need project notes, observations and original reference files. I write long notes, capture things outside, and need to return later and move my complete work to another installation. Make the everyday flow excellent.”

Success would be judged by what that person can complete. The exact-input Kanso result passes my frozen bar at 94/100, with an 8/10 first glance and the three remaining frictions listed above. I would want the next novice task assessed with the same independence: observe first sight before revealing implementation claims, then operate the work and preserve failures.

### Autonomous product evolution

Yes. The current instructions specify both an improvement inside the initial delivery and a disciplined next pass on an already good product. They give the agent a reason to continue after a technically working screen: reduce an observed repeated cost, strengthen comprehension or control, or improve continuity. They also tell it when an existing direction has earned preservation.

For the reviewed Kanso build, the next pass has a clear candidate and a measurable rejection rule: improve note recognition and first-view density without losing identifying text, original content, accessibility or continuation. A new style treatment that leaves the reading task worse would lose that comparison. This is the kind of evolution I would want a novice's agent to perform on its own.

## Retained deliverables

- Frozen rubric: `docs/reviews/v08/kanso-cold-209/00-frozen-rubric.md`.
- First-glance record: `docs/reviews/v08/kanso-cold-209/01-first-glance.md`.
- Sealed product review: `docs/reviews/v08/kanso-cold-209/02-phase1-sealed-product-review.md`.
- This adoption review: `docs/reviews/v08/kanso-cold-209/03-phase2-skill-adoption-review.md`.
- Personally viewed screenshot ledger: `evidence/v08/kanso-cold-209/viewed-ledger.md`.
- Complete native originals, downloads, full field diffs, media comparisons, body text, screenshots, input history and runtime logs: `evidence/v08/kanso-cold-209/`.
- Current official source copies and reading ledger: `evidence/v08/kanso-cold-209/phase2-sources/`.

Candidate source, canonical source, actual application data, Git and the shipping Skill were not changed by this review.
