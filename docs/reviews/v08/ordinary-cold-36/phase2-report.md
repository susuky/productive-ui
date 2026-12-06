# Ordinary cold review 36 — phase 2

## Decisions

**I would use Productive UI as my only installed UI/UX method for my ordinary product work: 90/100, Yes.** It takes responsibility for design choices, completes real work, and makes native data preservation part of the delivery. The exact retained specialist workflows are identified in the nine-package comparison below.

**World-class output from ordinary engineering intent: Conditional.** The original bicycle-workshop brief produced a usable first delivery scored **90/100**. A second ordinary request—asking the agent to choose and complete the most valuable improvement—produced a final delivery scored **94/100**, which passes the criteria fixed before package reading. The user supplied no layout, palette, typeface, benchmark score or next-step diagnosis. Put the autonomous improvement loop inside the initial world-class handoff.

**Autonomous product-experience evolution: 93/100, Yes.** The second version changes the morning decision and the parts-arrival routine. It separates work that can proceed from blocked promises, retains future and completed records, and receives a part in two visible activations from the list instead of four. Complete original text, six stable record IDs and the selected-record relationship survive.

The phase-1 scores and decisions are unchanged. This report evaluates the immutable package at `.artifacts/release36-skill-frozen/productive-ui`, supplied as the package integrated at commit `e4b924b5c9f148c64e5a7b4917d4ded655b78752`.

## Method and fixed request

The criteria and this request were written in [phase2-rubric.md](phase2-rubric.md) before reading the package:

> 我在小型自行車維修工作室工作。早上要知道今天先處理哪台車，記住故障描述、需要的零件與答應客人的交車時間；完工時可以快速標記，晚上關掉再開能繼續。幫我做一個每天願意打開的工作清單，資料留在這台電腦，版面和互動由妳決定。

The second request was fixed in that rubric but activated after the first working product was operated and preserved:

> 這個版本已經能用了，請妳自己選下一個最有價值的改善並完成它。

I used the frozen skill's art direction, typography, frontend engineering, quality frontier, color, design systems, accessibility and refinement workflow. Later capability probes used its live-source, capture, platform, Apple and diagram routes. No other installed design skill supplied implementation instructions. Primary competitor repositories supplied comparison facts after phase 1 was sealed.

The app is an isolated static implementation with browser-local persistence. Its product consists of `index.html`, `style.css` and `app.js`. It adds no runtime framework. All UI operation used owned browser contexts and complete authored records. Desktop was 1440 × 900; phone 390 × 844; text enlargement used a 360 × 640 viewport and measured 2× text, rather than device scaling.

Phase 2 was built and assessed by this same agent under the preregistered rubric. All four agent slots were occupied at the final review. The earlier three-app phase was a cold UI review, sealed before the skill was read. These are distinct evidence sources.

## First delivery: a repair ledger

I authored six multilingual repairs, each with the full bike name, customer, promised date/time, progress, parts state, failure/work notes and parts notes. The data include Traditional Chinese, English, French and Japanese, quotations, punctuation, multiple paragraphs and task-specific numbers.

The first two rendered directions used the same six records:

- **Ledger plus selected detail:** aligned promises and job identities, with full notes on a reading sheet.
- **Status board:** three lanes with complete parts descriptions.

At 1440 × 900 and 360 px thumbnails, the ledger made promises easier to compare and kept the long note readable. The board stranded four records in one tall lane and left large empty regions. The implementation retained the ledger's warm paper, dark technical text and restrained rust selection accent.

I inspected the actual Assigned-view image in [Linear's My Issues documentation](https://linear.app/docs/my-issues). The concrete reference mechanism was aligned, low-noise issue rows and a clear active state. The small workshop did not need its extensive navigation. The first implementation also corrected a weakness in both composition studies: it added dates beside times, so tomorrow's 09:00 could not be read as this morning.

The first version supports creating, reading and editing every field; full draft recovery; completion and reopening; search across the real text; progress filters; native JSON export/import; a selected detail pane on desktop; and a single-pane phone return route. Secondary data actions share the existing top toolbar.

### First delivery score

| Dimension | Score / 20 | Reason |
|---|---:|---|
| Task completion | 18 | Complete recording and completion, with a manual morning prioritization step. |
| Information structure | 17 | Stable time and identity columns; blocked, future and completed work still mixed under a today heading. |
| Visual craft | 17 | Consistent, readable and restrained; several secondary labels and the decision structure remain generic. |
| Interaction and accessibility | 18 | Native controls, drafts and focus recovery work after finishing; browser Back is not the record navigation route. |
| Faithful work and data | 20 | Every authored field and native identifier in the exercised normal workflow survives fresh import. |
| **Total** | **90** | **Ordinary adoption: Yes. World-class: No.** |

This score was sealed before the improvement in `evidence/v08/ordinary-cold-36/phase2/v1-sealed-delivery.json`. The source remains in `.artifacts/ordinary-cold-36/phase2/v1/`; the original attempt before the desktop-focus repair is also preserved.

A later failed-save probe exposed a mutation-before-persistence defect in the inherited save handler. The original score and source remain unchanged; the final version corrects that observed failure mode. The first seal records what had been operated at that time.

## Chosen improvement and observed gain

The opening-of-day screen contained an earlier promised Brompton waiting for a part, a Surly already being worked on, a Giant ready to start, a completed Fuji and two future repairs. The values were present, but the mechanic had to mentally subtract completed, blocked and later work from a single sorted list.

My hypothesis was:

> Group repairs by present actionability and expose parts receipt beside the selected job, so the mechanic identifies work that can proceed and handles a blocked promise without entering the entire record editor, while preserving the ledger, full notes and all record identities.

I rendered two new alternatives with the same native data. The selected route groups existing rows as “現在可做”, “交車受阻”, “之後” and “可交車”. The rejected route adds a large “下一台” feature above the old list. The feature repeats a record and consumes the best reading area while leaving the old mixed list underneath.

The first grouped rendering pushed the sixth job below a 900 px desktop. The final wide-screen row padding makes all six jobs visible; phone row geometry remains comfortable. The actual six final row bottoms were 337, 414, 537, 614, 737 and 814 px in the measured final state.

“零件到齊” sits beside the selected repair's parts status. It updates the same record, moves the job into the actionable group, and offers Undo. The original note about the expected delivery date stays intact.

| Routine | First version | Second version | Observed result |
|---|---|---|---|
| Find work that can proceed today | Read and mentally filter the flat list | Read the explicit actionable group | Initial group contains the Surly and Giant; the blocked Brompton is separately visible. |
| Receive a part from the list | Open job → Edit → change select → Save | Open job → 零件到齊 | Four visible activations become two. |
| Correct mistaken receipt | Reopen the editor and change state | Undo beside the result | Exact original job values return, including the previous timestamp. |
| Continue after receipt | Infer the job's new place in the flat list | Same job appears in actionable work | Brompton becomes the first actionable promise; other jobs retain their identities. |
| Keep long work notes | Read/edit/save full text | Same full workflow | No truncation or rewritten original text. |

This is an observed action-count gain, with the fixture and complete command transcript preserved. It is not a claimed human completion-time study.

### Second delivery score

| Dimension | Score / 20 | Reason |
|---|---:|---|
| Task completion | 20 | The morning choice, parts receipt, completion and saved continuation are explicit and operable. |
| Information structure | 19 | Current work, blocked promises, later work and pickup-ready bikes are distinct without losing records. |
| Visual craft | 17 | The established ledger language survives; disciplined grouping and row rhythm improve the decision. |
| Interaction and accessibility | 18 | Direct action and Undo, meaningful settled focus, normal and enlarged operation, and corrected failed-save recovery. |
| Faithful work and data | 20 | Full native records, IDs, timestamps and selection survive final fresh import; failed writes retain the draft and prior committed values. |
| **Total** | **94** | **Ordinary adoption: Yes. World-class for the supplied brief: Yes.** |

The independent evolution score is **27/30 consequence + 19/20 judgment + 19/20 completion + 20/20 preservation + 8/10 proportional cost = 93/100**.

The final source is `.artifacts/ordinary-cold-36/phase2/v2/`. Both refinement alternatives and the second version before its storage-failure repair remain available.

## Full work, enlargement and failure evidence

### Original values and relationships

The first native comparison reports no differences between the export and a fresh-context import/re-export. It also compares all original authored fields by key, including the complete draft after reload. The six generated IDs are retained in the evidence, along with `createdAt`, `updatedAt`, `selectedId`, schema and draft state.

The second version starts by importing that exact first-version native file. Its initial comparison is also empty. The deliberate second-round changes are explicit: Brompton's parts become ready, Surly becomes pickup-ready, Rowan's note receives the full authored shift handoff, and those changes receive updated timestamps. Other original values and all six IDs remain intact.

Final results:

- `v1-native-comparison.json`: no native, authored-field or draft differences.
- `v2-native-comparison.json`: no fresh-import differences and no unexplained original-value differences; the complete intended change list is retained.
- `v2-final-native-comparison.json`: six jobs, all original IDs, no native differences and no unexpected original-value changes after the final save-boundary repair.
- `v2-storage-final-comparison.json`: failed save leaves six committed jobs and the full draft; retry creates one new job; completion and parts write failures preserve prior native values; failed-work export imports into a fresh context and completes as exactly one new job.

The separate failure fixture adds a fully authored Peugeot repair in its own contexts. It does not change the six-record comparison corpus.

### Actual focus and text enlargement

The initial desktop row click replaced its focused DOM node and left BODY focused. I preserved that first source and repaired the selection handoff to the same stable record. Settled phone Back focus returns to the selected bike row. Immediate samples taken before its animation-frame restoration are retained beside the settled result.

Seven complete enlargement records establish factor 2, zero font-size mismatches, zero numeric line-height mismatches and unchanged native appearance. Five intermediate observations preserve the newly rendered, not-yet-measured nodes before the next controlled measurement. That prevents a rerender from being silently treated as already doubled.

Long notes were read and edited at 360 × 640, then saved by visible action and keyboard shortcut. The complete resulting native text was compared after reload and fresh import.

The first enlarged-editor axe run found `page-has-heading-one`: the queue's heading was hidden on the phone editor. The final app uses a stable app heading and the queue at the next level. The final enlarged-editor audit and the desktop audit report no interface-audit findings and no axe violations. The watcher ran during source edits and recorded successful checks.

### Preserved first failures

The action transcript and `first-failures.md` retain implementation and harness failures:

- An initial nested-string artifact call failed before execution; a later oversized argument batch also failed validation.
- An unsupported `--runtime-root` flag was used on the watcher, then removed after its explicit error.
- Exact label matching for a wrapped select and a textbox query for a search input were corrected using the actual accessible roles.
- A phone script tried a hidden list while detail was active, then used the visible return control.
- A raw JSON-string draft comparison disagreed because of key order; complete field comparisons resolved it.
- The first grouped layout pushed the last job below the intended desktop view.
- The missing mobile heading was preserved in the first axe result.
- The first pointer-based storage probe observed a failed draft write. A deliberate Ctrl+Enter Save then exposed the actual failed-submit defect: the export contained an unsaved new record plus its draft, and retry produced two matching jobs.

The final repair restores the previous committed in-memory record state when the corresponding write fails. The repeat produced six committed records during failure, seven after retry, one matching new record, and no changed status or parts values after failed operations. Full failed exports and the pre-repair source remain intact.

## Additional installed-workflow operations

**Live source acceptance.** In a separate copy of the first version, I selected the list through the live picker, previewed a compact variant and accepted it. The bridge reported `style.css` applied. After disposal and reload, the measured first-row height remained 76.9375 px and all native fields compared equal. Evidence: `live-source-operation.json`, `live-preview.png`, `live-accepted-reload.png`.

**Operated screen capture.** The capture helper produced HTML, PNG, DESIGN.md and metadata with complete status, no failed assets and no warnings. Opening the HTML in an offline browser preserved all six titles and the selected complete note and parts. No Stitch connection was exposed in this environment, so the evidence records local capture and source implementation. Evidence: `v1-capture/` and `capture-offline-operation.json`.

**Current web guidance.** The package's on-demand route successfully searched for dialog/focus guidance and retrieved the current dialog guide through the Modern Web Guidance standalone CLI. The full returned guide was read and retained. This uses a current documentation tool without installing another UI/UX skill.

**Apple lookup.** The Flutter/widgets query returned the framework/native-extension boundary and a live Apple Widgets article read with HTTP 200, title and outline. This demonstrates the lookup/review route. The app exercised in this review remains a browser app.

**Design catalog.** The workshop/repair/ledger query returned a carbon-workshop direction and a botanical-ledger match. The latter matched one word while describing a different product category. The agent's actual task judgment selected the repair ledger. Catalog size and keyword matches did not decide the result.

**Native sequence and editorial export.** My original bilingual repair sequence has three named participants and sixteen ordered native events, including waiting-parts and mistaken-receipt branches. The reader preserves the complete source and event records. It explicitly reports partial geometry coverage (exit 3); the editorial exporter succeeds and produces HTML, standalone SVG and a PNG.

The first exported phone figure makes the SVG labels very small. Expanding its reading list exposes `SOLID`, `DOTTED`, `ALT_START`, `OPT_END` and M/W/S aliases. The desktop figure is legible and the semantics are intact, while the phone reading surface and default styling need a deliberate craft pass. Original output is preserved at `.artifacts/ordinary-cold-36/phase2/diagram-delivery/`; evidence is `diagram-phone.png`, `diagram-phone-observation.json` and `diagram-native.json`. This concrete result informs the conditional Diagram Design replacement judgment.

## Nine independent replacement judgments

Scores express confidence in removing each package for its normal relevant job, based on primary documentation and the named Productive UI operations. Components are overlap / 40, method / 30, practical support / 20 and context cost / 10.

| Primary comparator | Components | Score | Decision | Reason and retained specialty |
|---|---|---:|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 39 / 28 / 19 / 9 | **95** | **Yes** | Current web-platform guidance is retrieved on demand. The frozen package explicitly routes to its standalone CLI; I executed search and retrieve, then read the returned dialog guide. Keep the live CLI/documentation as a tool rather than another installed design skill. |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 29 / 21 / 10 / 8 | **68** | **Conditional** | The package captured the operated page and full current values, and the offline HTML preserved all six job titles and the selected complete note. Its documented canvas route covers project/file/screen exchange. Retain the Stitch specialist workflow for multi-screen generation, React Native/dashboard conversion and Remotion output; this environment exposed no Stitch connection for a remote round trip. |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | 36 / 26 / 17 / 9 | **88** | **Yes** | Typography, color, layout, focus, writing, motion and iterative review fit the package's coherent task workflow. Its actual build/refinement and focus recovery covered my normal design-engineering use. The competitor's afk/upskill and component-state utilities remain useful standalone work aids when those exact workflows are requested. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 28 / 22 / 15 / 8 | **73** | **Conditional** | Retain it for company-site production that specifically uses curated photography, dealt hero/effect moments and its opinionated page/performance gates. Productive UI's material and image acquisition guidance is useful, but my operational-app result and its small catalog do not establish comparable production breadth for that job. |
| [Impeccable](https://github.com/pbakaus/impeccable) | 36 / 27 / 18 / 9 | **90** | **Yes** | The actual live picker accepted a compact list, wrote style.css, survived reload and preserved every native field. Audit plus axe and an active watcher ran successfully. This covers my normal review/refine/live-design work; a team using Impeccable's exact detector rule IDs can continue its standalone CI command. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 31 / 24 / 15 / 8 | **78** | **Conditional** | Retain its broad searchable industry/style/font/stack recommendation catalog when that catalog is the job. Productive UI's smaller original catalog supplies useful composition and version routes, while its workshop query also returned a botanical ledger by a single word match. The actual app came from the agent's task judgment. |
| [Hallmark](https://github.com/Nutlope/hallmark) | 29 / 24 / 15 / 8 | **76** | **Conditional** | Retain it for material-led marketing production with its large theme/photo catalog and staged cold hero review. Productive UI provides two-route art direction and current media acquisition, and is stronger in my exercised data-continuity routine; I did not operate a matching Hallmark-style company-site build. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 30 / 24 / 12 / 8 | **74** | **Conditional** | Common native sequence ingestion and HTML/SVG/PNG delivery worked with full source and ordered branch semantics. The generated phone figure used tiny labels, and its expanded reading list exposed raw parser kinds and participant aliases. Retain the specialist for finished publication diagrams, its broader type recipes and diagram-specific checking until this delivery path receives a craft pass. |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 35 / 27 / 18 / 9 | **89** | **Yes** | For source-grounded HIG review, the package supplies focused actions, broad official topic lookup and framework/native boundaries. The actual Flutter/widgets query returned the current Apple article with HTTP 200 and the native-extension route. Native product execution belongs with the target SDK/device; no second installed design method is required for that review route. |

The daily sole-skill score is **18/20 coverage + 19/20 reliability + 20/20 ordinary-language agency + 17/20 visual craft + 8/10 practical tools + 8/10 context cost = 90/100**. The successful ordinary application and its refinement support that choice. The conditional rows name situations in which I would retain a specialist workflow.

## Timing

All times are UTC and are stored in `build-timing.json`.

| Event | Time |
|---|---|
| Request and criteria established | 2026-12-06 02:13:38 |
| Composition/build started | 02:18:53.310 |
| First working delivery and native round trip | 02:26:22.162 |
| Autonomous follow-up activated | 02:28:30.666 |
| Second improvement operated and native round trip completed | 02:33:54.891 |
| Extended capability/failure replay and final repair verified | 02:44:50.643 |

The first delivery took 12 minutes 44 seconds from the fixed request, including reading and reference work. The final second-delivery verification includes the separate capability probes and the observed storage-failure repair. These are recorded session times, not a speed claim about a typical user's project.

## Phase-1 friction to route separately

The original cold report remains [phase1-report.md](phase1-report.md), with its sealed scores in [phase1-sealed.json](phase1-sealed.json): Coffee 94, Pottery 91 and Workspace 89. All three were adopted for their ordinary briefs; Coffee met that phase's world-class threshold.

Concrete native-UI pointers are collected in [phase1-friction-pointers.md](phase1-friction-pointers.md):

- Pottery: class notes collapse after roster operations, and learner notes close after leaving and returning to the class.
- Workspace: creating a new document while the previous document is in Preview retains Preview, leaving no writable body until Write is activated.
- Workspace: returning to a document/preview can retain an unhelpful reading offset with the title above the viewport.

These preserve complete content. The friction concerns orientation and repeated work.

## Deliverable map

- Criteria: `docs/reviews/v08/ordinary-cold-36/phase2-rubric.md`
- Sealed decisions: `docs/reviews/v08/ordinary-cold-36/phase2-sealed.json`
- This report: `docs/reviews/v08/ordinary-cold-36/phase2-report.md`
- First and second complete apps: `.artifacts/ordinary-cold-36/phase2/v1/` and `v2/`
- Original records and every native comparison: `evidence/v08/ordinary-cold-36/phase2/`
- Full commands/results/errors: `actions.jsonl`
- Original failure notes: `first-failures.md`
- Image and measurement index: `evidence-summary.json`, `text-enlargement-index.json`

The frozen package, frozen phase-1 input, shared product, shared tests, README and Git state were not modified. Runtime closure is recorded separately in `runtime-closure.json`.
