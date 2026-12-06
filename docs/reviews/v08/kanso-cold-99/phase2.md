# Cold review 99 — Phase 2

**Status: sealed.** Phase 1 remains **96.4/100**, with its original rubric, two deductions and five passed gates. This report was written after the Phase 1 freeze and before any builder changes. No other review report was opened.

## Decision

| Question | My judgment | Basis |
| --- | --- | --- |
| Would I uninstall the other nine UI/design skill packages and keep Productive UI? | **Yes.** I would use Productive UI as my sole installed UI/product-design method. Its documented external tools remain available for their relevant jobs. | My operated Kanso task, the shipping skill and references, the nine official source readings, and three successful CLI calls below. |
| Can an ordinary brief from someone without a design background lead to world-class UI/UX? | **Yes; ordinary task language is the input I would use.** The agent should choose the composition, typography, navigation and implementation. | Frozen Kanso clears my preregistered world-class bar. Productive UI explicitly assigns these decisions and the completed result to the agent. |
| Would I delegate autonomous product evolution to it? | **Yes.** Its observation → ranked opportunity → implementation → replay method is a useful basis for improving an already strong product. | The shipping instructions require a substantive product pass before delivery. My two observed Kanso frictions provide concrete next work. |

These are three installation and delegation judgments, with different execution records. **Personally operated:** the frozen product and three CLI routes. **Source reviewed:** the shipping method and official competitor instructions. **Inferred preference:** choosing a single installed design method and expecting the same method to generalize to a fresh brief or a new improvement. Fresh brief-to-code generation and a new product implementation pass were not part of this review.

## Why I would choose a single installed method

The strongest reason is ownership of the whole job. A novice can describe the work they want to accomplish. Productive UI makes the agent select a visual direction, compare materially different compositions when useful, build the interaction, operate the actual content, and finish the strongest observed improvement. Its quality target includes the active, narrow, editing and recovery states.

That matches what mattered in my cold use of Kanso: I could author, organize, link and recover real work without a product guide. The interface also retained its composure through long multilingual writing, a native transfer and a cold offline browser start. My two deductions concern repeated discovery and scanning effort, so they describe useful next changes without displacing the successful product.

The nine sources contain valuable specialized methods. I found an explicit Productive UI route for each concrete comparison task below. I have no evidence-based reason to keep another entire skill installed for this workflow. I would still call a documented external tool when its job arises, such as Modern Web Guidance's current browser guidance or a connected Stitch service.

## Operated evidence

The complete frozen product observations and raw evidence remain in [Phase 1](phase1.md) and [phase1-frozen.json](phase1-frozen.json).

| Operation | Observed result |
| --- | --- |
| Cold product use | Four original notes, two custom notebooks, three tags and one native relation. The long note was 4,300 characters after a real middle edit. Keyboard and visible Undo/Redo, saving and reload preserved the expected text. |
| Native transfer | A native ZIP entered an empty runtime/profile. All note/notebook/link/settings content, identities and order were preserved. Four document binaries, five version binaries and the original attachment bytes matched exactly. The attachment storage path was rebased, and export time changed. |
| Offline return | After terminating the whole browser, a new browser process started offline before its first URL. All four notes and the attachment returned. |
| Responsive operation | Four requested viewports at normal size and exact 2× computed font/line-height, including SVG, passed the representative task and overlay paths. The invalid transition-contaminated measurements remain preserved and excluded. |
| Productive UI catalog | `python3 skills/productive-ui/scripts/design-catalog.py search community archive --kind style` returned two candidates and per-candidate matched/unmatched terms, exit 0. “Saffron table” matched community; “Museum card” matched archive. This output calls for the agent to select the task-relevant direction. |
| Apple guidance route | `python3 skills/productive-ui/scripts/apple-guidance.py search sidebar compact --platform iPad --framework SwiftUI --limit 1 --read --format json` returned the Search fields HIG entry, current source-read metadata, HTTP 200 and a 16,527-character article, exit 0. |
| Current web guidance | `npx --yes --ignore-scripts modern-web-guidance@latest search "dialog backdrop animation"` returned ten matching guide IDs, including top-layer animation, dialog dismissal and focus-related dialog guidance, exit 0. |

Literal commands, stdout, stderr, timing and exit status are retained in [cli-results.json](../../../../evidence/v08/kanso-cold-99/phase2/cli-results.json). The three calls took approximately 0.06, 0.55 and 0.62 seconds respectively. No product source was modified by this review.

## Nine-source comparison

This table compares official instructions with the shipping Productive UI route. “Covered” here identifies the relevant method or tool route. Executed routes are identified in the preceding table.

| Official source actually read | Concrete task and source strength | Productive UI route and installation judgment |
| --- | --- | --- |
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance), `skills/modern-web-guidance/SKILL.md` | Select a modern browser capability using current guidance, browser-support policy and a targeted legacy scan. The source describes Baseline policy, search/retrieve and verified scan findings. | `references/platforms.md` explicitly calls the same standalone search/retrieve/legacy-scan CLI, checks supported browsers and replays focus/dismissal behavior. I operated its search route. **Covered; no separate skill needed for this job.** |
| [Stitch](https://github.com/google-labs-code/stitch-skills), `plugins/stitch-design/skills/generate-design/SKILL.md` | Generate, edit or vary a real screen through Stitch MCP; carry project design-system context; recover V2 timed-out jobs through existing conversation/canvas reads. | `stitch-workflow.md` supplies operated-interface capture, schema discovery, project upload, design-system context and a source implementation round trip. It distinguishes the connected remote step from local work. **Covered as a documented workflow; no remote Stitch generation was executed here.** |
| [Jakub Krehel](https://github.com/jakubkrehel/skills), `better-ui` and `variant` skills | Focused optical and interaction polish; three component variants with meaningful differences and an explicit user choice. | `typography.md`, `art-direction.md` and `live-design.md` address real specimens, optical alignment, substantive alternatives and source-backed adoption. Productive UI assigns the normal design choice to the agent, which fits my novice brief criterion. **Covered; I prefer its default ownership.** |
| [Taste](https://github.com/Leonxlnx/taste-skill), `skills/taste-skill/SKILL.md` | Professional company sites with product/place/service-specific imagery, a coherent visual world and deliberate hero/section composition. | `art-direction.md` selects the dominant actual object, type/material relationship and useful action; `brand-production.md` supplies sourceable assets and generated token/material outputs. Its operational-workbench route fits Kanso's working object. **Covered; the other source's house style is an optional taste preference.** |
| [Impeccable](https://github.com/pbakaus/impeccable), `.agents/skills/impeccable/SKILL.md` | Product/design context, explicit critique and repair commands, live variations, edit feedback and a rendered finish. | Shipping Productive UI includes task/design context, audit/refinement routes, a live picker and source bridge, edit hooks and watch feedback. **Covered as method and tools; I did not execute an Impeccable-versus-PUI live-edit benchmark.** |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), `.claude/skills/ui-ux-pro-max/SKILL.md` | Searchable styles, palettes, typography, stack guidance and persisted design-system outputs. | `brand-production.md` and `design-catalog.py` provide searchable direction/stack/asset routes and token/CSS/DESIGN outputs. I operated its catalog. The query exposes relevance per result. **Covered for choosing and producing a coherent direction; catalog row count does not determine my installation choice.** |
| [Hallmark](https://github.com/Nutlope/hallmark), `skills/hallmark/SKILL.md` | Distinctive material-led sites, actual imagery, theme scaffolding and rendered finish gates. | `art-direction.md` and `brand-production.md` make the working object, real asset and consistent material carry identity. Ordinary decisions can be inferred from the task. **Covered; I prefer that default for a non-designer who wants a completed outcome.** |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design), `skills/diagram-design/SKILL.md` | Branded editorial diagrams, visual-type selection, import fidelity and measured connector/geometry checks, then export at reading size. | `diagrams.md`, `diagram-import.md` and the shipping reader/export routes preserve semantic records, native sources, identities and relationships, then inspect native output and the final reading view. **Covered as a concrete route; diagram rendering/import was not exercised in Phase 2.** |
| [Apple Design](https://github.com/dickwu/apple-design-skill), root `SKILL.md` | HIG-grounded review and platform/framework-aware implementation, including native and cross-platform routes. | `apple-guidance.md` supplies platform/framework/topic lookup and live official-source reads; `platforms.md` specifies native navigation, larger text, keyboard and lifecycle replay. I operated the HIG source-read route. **Covered; I would use the current official source with the target runtime.** |

The source-reading scope is the named skill files, rather than every file in each repository. Additional fetched files and README snapshots are retained as acquisition records. The source ledger identifies what I actually read.

## Ordinary brief and the world-class bar

My ordinary task was to organize a community sound exhibition. It supplied no typeface, palette, spacing scale, information architecture or interaction specification. I could complete the work in the product from the available interface. The result passed the rubric registered before my first product view: at least 90 overall, at least 8 in each dimension, and all five preservation/operation gates. Its final score stays 96.4.

The shipping skill has a credible mechanism for reaching this kind of outcome: infer routine decisions, choose two genuinely different compositions for consequential work, select the stronger rendering, carry the identity through real states, then operate the actual result from a novice's point of view. Its visual and task-quality checks are separate. That is the combination I would entrust with an ordinary brief.

My confidence is highest for the inspected Kanso workflow. The fresh-build expectation is my judgment from the inspected result and the shipped method. The nine alternatives were read, so the table expresses capability routing and installation preference rather than comparative product scores.

## Autonomous evolution: the next useful work is already concrete

I would delegate these two changes in this order:

1. **Make the note-action locations predictable.** The cold relation-creation path took seven explicit steps across two menu contexts and the editor link form. Align the shared action vocabulary and placement in existing note menus. Replay creating a relation, following it and returning to the original note; compare actual step count and discovery effort.
2. **Improve short-phone overview scanning.** At 320 × 568 and true 2× text, the equipment card measured 348.53125 px high and surfaced the raw attachment filename. Use a compact readable summary and appropriate attachment treatment. Keep the complete source visible in the note and preserve native export/import. Replay the same overview with the same four notes.

These choices follow the shipping refinement rule: preserve the successful composition and complete work, rank recurring task costs, implement the most useful observed change, and replay the affected path plus a neighboring state. The 96.4 product has useful remaining work because task friction is specific and observable. This Phase 2 report records the decision; builder work follows separate authorization.

## Record and resource closure

- Full shipping `SKILL.md`, the used reference snapshots and the nine official-source snapshots are retained under [Phase 2 evidence](../../../../evidence/v08/kanso-cold-99/phase2/).
- [phase2.json](phase2.json) records evidence classes, judgments, reading scope and execution status.
- Phase 1 files remain unchanged. No competing reviewer report was opened.
- The browser/runtime cleanup from Phase 1 remains in effect. This phase launched no browser or product runtime. The CLI runner completed with exit 0.
- Root disk use after the three CLI calls: **73.006%**. Shared port 19544 and other agents' processes were untouched.
