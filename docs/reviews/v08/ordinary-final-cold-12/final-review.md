# Independent final review — ordinary-final-cold-12

Completed: 2026-12-05 UTC  
First verdict frozen: **2026-12-05T01:32:12.119797+00:00**  
Subject: three ordinary-request products, current **refinement-2** builds.

## Decision

**I would use all three daily. C is world-class for its compact volunteer-scheduling job; A is close, and B is a strong professional utility. I would make Productive UI a primary product-building skill, but would not uninstall all nine alternatives and keep it alone.**

| Product | Frozen score | Daily use | World-class judgment |
| --- | ---: | --- | --- |
| A — 回甘 coffee journal | **94 / 100** | Yes | Near, not yet |
| B — Release queue | **92 / 100** | Yes | Strong utility; not yet world-class |
| C — MEND volunteer rota | **96 / 100** | Yes | Yes, for the demonstrated scheduling task |

These scores were fixed after using the rendered apps and before reading Productive UI’s skill, source, builder records, registration, baselines, or first-delivered apps. [first-verdict.md](first-verdict.md) is unchanged. The later documentation and original-build inspection establish provenance and capability attribution; they do not revise the scores.

The strongest result is continuity of real work. All three preserve unfinished edits across navigation and reload. All three expose a meaningful failure and retry path when local writes fail. Downloaded files agree with visible saved edits. C additionally maintains session coverage while resolving a real staffing conflict, and Undo survives reload.

The remaining problems are small but concrete. A clips the year in its date field under actual 200% text enlargement. B has a singular/plural export-copy error. The larger point deductions concern capture efficiency, saving-rule consistency, and composition; the evidence does not turn those preferences into broken tasks.

## Remaining issues, ordered by reproducibility and impact

### A-01 — Year clipped in the enlarged date input

**Classification:** actual visible text clipping; adaptation defect. **Frozen deduction:** 2 points.

1. Open A at 390 × 400.
2. Start a cup, or resume an unfinished cup with date 2026-12-05.
3. Double actual computed font sizes and pixel line heights of the rendered elements. Do not scale the page.
4. Scroll the form to the date field and let transitions settle.

The date field remains about 132 px wide while its text grows to about 28 px. The native date segments and calendar affordance compete for that width; the year is visibly cut. The entered date value remains intact. [Screenshot](screens/A-settled-text-200-date.png); action `A-date-200` in [events](actions/events.json).

A targeted correction should allow the native date control to size with text, including inside the short viewport. This does not require a new row or a different form architecture.

### B-01 — Singular export count says “1 releases”

**Classification:** copy defect. **Frozen deduction:** 1 point.

1. Search for Billing, leaving REL-107 as the single matching release.
2. Assign Mina inline.
3. Open its detail, select Nora, leave the change unfinished, and return to the queue.
4. Reload, then choose Export CSV.

The review accurately shows the pending Mina → Nora assignment, but its count reads **“1 releases in this view.”** Save & export succeeds and produces the correct CSV. [Screenshot](screens/B-export-unsaved-result.png); action `B-export-unsaved-result` in [events](actions/events.json); [download](downloads/B-saved-releases.csv).

The repair is singular/plural copy. No layout change is required.

### Safe but less effortless interactions

| Observation | Classification and actual effect | Evidence |
| --- | --- | --- |
| A’s long new-cup form in a short window | Ergonomic cost. Header and persistent actions leave a small scrolling body; every tested field and action is reachable. Frozen deduction 2. | [Short form](screens/A-draft-short-form.png), [200% form](screens/A-text-200-form-short.png) |
| A’s origin + personal bean title wraps heavily at 320 px | Hierarchy preference under natural entered text, not clipped or missing data. “台灣・阿里山・週六晨光・阿里山” is a long composite heading. Frozen deduction 1. | [Personal list](screens/A-final-personal-list-320.png) |
| A import leaves demonstrations alongside personal records | Explicit, reversible onboarding step. Six samples remain until the user chooses the available removal action. Frozen deduction 1. | [Imported profile](screens/Ai-imported.png) |
| B inline owner selection saves immediately; detail owner selection uses Save | Two saving rules for the same action. Unsaved markers, reload recovery, and export review all worked. I observed no false saved state. Frozen deduction 2. | [Unsaved detail](screens/B-unsaved-owner-short.png), [Export review](screens/B-export-unsaved-result.png) |
| B desktop detail allocation | Composition preference: a broad sparse queue beside an approximately 340 px detail. This is not content loss or a broken layout. Frozen deduction 3. | [Settled desktop](screens/B-settled-desktop-detail.png) |
| B short mobile detail requires scrolling before assignment | Navigation/access cost. At 200% text, owner and Save remain reachable. Frozen deduction 1. | [Scrolled owner](screens/B-text-200-owner-short.png) |
| B finish feels less deliberate than the strongest productivity tools | Subjective craft judgment, not a demanded extra feature. Frozen deduction 1. | [Desktop queue](screens/B-initial-desktop.png), [Detail](screens/B-settled-desktop-detail.png) |
| C short editor with 200% text has a narrow scrolling band | Ergonomic cost; tested inputs and Save remain reachable. Frozen deduction 2. | [Editor](screens/C-text-200-editor-short.png), [Scrolled inputs](screens/C-text-200-edit-scrolled.png) |
| C schedule uses 24-hour notation; native time input shows AM/PM | Browser-locale notation inconsistency; actual values agree. Frozen deduction 1. | [Editor](screens/C-edit-desktop.png), actions with recovered fields |
| C small location/date/save metadata at 320 px | Secondary-type hierarchy preference. Core session information remains readable. Frozen deduction 1. | [Resolved schedule](screens/C-resolved-mobile-320.png) |

**No tested current path became impossible to complete. No tested current path lost entered work or claimed a failed write had been saved.** The frozen review found zero application page errors. Normal and enlarged-text views had no horizontal document overflow.

A future B composition change should first show a concrete candidate with the same eight releases and preserve eight desktop / five mobile entries of useful queue content. The present evidence favors correcting the copy immediately and treating the spatial ratio as a separate design decision.

## What the real tasks established

### A — A personal journal with a reusable brewing memory

The first personal cup was “週六晨光・阿里山”, origin “台灣・阿里山”, roaster “山路咖啡”, light roast, honey process, V60, five stars, and a favorite. I entered 茶感 and 桂花, the note “熱時桂花香，放涼像梨子茶。下次把水溫降一度。”, and a 16 g / 240 g / 92°C / 2:30 recipe with K-Ultra 6.2 grind and “40g 悶蒸 30 秒；再注到 140g、240g。”

Closing with 先放著, reloading, and choosing 繼續記錄 recovered all of those inputs. After saving, 照這杯再沖 carried the brewing parameters into a second cup dated 2026-12-06. I changed water temperature to 91°C and entered “第二杯：91 度更甜，留下作為日常配方。” The app reset tasting/rating/favorite for the new cup. That choice fits the user’s goal: reuse a recipe while recording a new sensory result.

Searching 桂花 found the first cup; favorite filtering also worked. I removed six samples, undid the removal, removed them again, archived the personal first cup, and undid the archive. The actual exported JSON contained the two personal cups and their recipe values. Import into an isolated fresh profile recovered both. [JSON](downloads/A-aftertaste-2026-12-05.json), [flavor search](screens/A-flavor-search.png), [repeat recipe](screens/A-repeat-detail-mobile.png), [import result](screens/Ai-imported.png).

For the failure case, I entered “午後拿鐵・巴西” with “牛奶 150ml，像榛果巧克力。” and temporarily made browser storage writes throw QuotaExceededError. The form retained its contents, said it could not save, and offered 重試儲存. Restoring storage and retrying saved it; reload showed three personal cups. [Failure state](screens/A-save-failure.png), [final storage](actions/A-final-storage.json).

The paper/forest/rust palette, restrained mark, serif Chinese headings, and contrasting list/detail treatment make this feel like a considered journal. Its visual identity supports slow reading and returning to a worthwhile cup. Capture is the weaker half of the experience.

### B — Assignment, pending work, and export agree

I found Billing / REL-107, assigned Mina inline, then chose Nora in its detail without saving. After returning to the queue and reloading, the pending owner and Unsaved marker remained. Export opened a review showing the exact change, REL-107 Mina → Nora.

Save & export downloaded this row:

```csv
id,title,service,owner,status,notes
"REL-107","Billing worker retry","Billing","Nora","blocked","Retry queue stalls after an expired lease."
```

The saved owner survived reload. Archiving changed active/blocked counts correctly; Undo restored REL-107 with its saved owner and status. The blocked filter returned the expected three releases. A failed storage write during direct assignment of REL-105 to Alex produced an Unsaved marker, a failure message, and Retry. After restoration, retry and reload retained Alex. [CSV](downloads/B-saved-releases.csv), [write failure](screens/B-save-failure.png), [final storage](actions/B-final-storage.json).

The queue’s low ornament, direct row assignment, readable service/notes, and restrained blocked emphasis serve daily triage. Mobile cards remain useful. The open desktop detail gives too little useful emphasis to the active release for my taste, but changing that allocation is a design choice with density tradeoffs.

### C — Coverage is treated as the outcome

I changed “Clothes worth keeping” to “Clothes worth keeping — winter repairs” and entered:

```text
Keep 2 sewing machines ready.
Marta: buttons, hems; Elliot: zips.
Bring spare bobbins.
```

I deliberately left Ends blank, closed the editor, and reloaded. The schedule retained the saved title and offered Resume. Resuming recovered the unfinished title, multiline note, and blank end time. I restored 11:30 and saved.

Next, I kept Priya on clothing and assigned the available Tom to Toasters & kettles. The resolver showed both affected sessions and available cover with specialties. All six sessions stayed covered. After reload, Undo restored the prior assignments while retaining the independently saved title and notes. I then resolved both overlaps with Priya on Toasters, Marta on clothing, Elliot on Chairs, and Priya on Lamps. The final schedule had **6/6 covered, 0 unstaffed, and 0 overlaps**.

The bike note “Tom checked the blue bike.\nNeed 2 × 700c tubes, then a brake test.” survived a simulated write failure, Retry, and reload. The original entered chair note about clamps and the 13:15 collection remained. Filtering by Marta returned her sessions; the zero-overlap filter offered a clear route back. [Resolved schedule](screens/C-all-conflicts-resolved.png), [failure state](screens/C-save-failure.png), [final storage](actions/C-final-storage.json).

I downloaded the actual CSV and shareable HTML. Both contained six sessions and the edited names, assignments, times, and multiline notes. I opened the downloaded HTML in another browser context and read the mobile result. [CSV](downloads/C-mend-saturday-rota.csv), [HTML](downloads/C-mend-saturday-rota.html), [rendered HTML](screens/Ch-export-mobile.png).

C’s value is the alignment between composition and responsibility: time, session, staffing, notes, and conflicts stay connected. The overlap flow makes a concrete decision possible without leaving the user to reconstruct coverage elsewhere.

## Strong finished-product reference lenses

I judged the apps against finished-product expectations rather than a prior Productive UI version. The following official documentation was inspected after the frozen verdict to make the named reference lenses explicit:

| Reference | Relevant standard used | Exact primary source |
| --- | --- | --- |
| Day One | Find and revisit a meaningful personal entry through search, favorites, tags, and reusable entry structure. A’s retrieval and recipe reuse were tested directly. | [Features](https://dayoneapp.com/features/) |
| Linear | A queue should make review, prioritization, and actions direct; task clarity and throughput matter more than decorative density. B’s lookup, assignment, and export were tested directly. | [Triage](https://linear.app/docs/triage) |
| When I Work | Replacement choices should reflect who can actually cover a shift. C’s concrete cover choice and continued coverage were tested directly. | [Finding a replacement](https://help.wheniwork.com/articles/finding-a-replacement-for-a-shift-computer/) |

I did not run those reference products during this review. Their documented workflows inform the quality lens; the scores come from operating the delivered apps.

## Original ordinary builder versus later refinements

After freezing the verdict, I read the current Productive UI skill and its refinement, quality-frontier, and evaluation references. I then read the three original TASK files, registrations, and run records, and operated the original delivered apps plus B/C baselines.

The registrations describe fresh ordinary-language builders with the complete captured skill, no reviewer diagnoses, no implementation conversation, and no builder interventions. The three recorded runs took approximately 26.6, 25.3, and 15.9 minutes respectively. These are recorded builder durations, not time I independently measured. The source paths and read chronology are in [provenance.json](provenance.json).

A’s original run record discloses incidental other-worker stdout exposure after its source changes were complete. It records stopping and informing the parent, and no use of that output for design. I preserve that disclosed qualification in provenance. B and C record no interventions. I did not inspect any prior reviewer folder.

I performed additional original-build checks:

- **A original:** entered “原始交付・草稿檢查”, kept the draft, reloaded, and recovered it. Draft continuity was already present.
- **B original:** left an owner change to Nora unfinished, returned to the queue, and reloaded; Nora remained. Separately, I changed the baseline REL-107 owner to Mina, then navigated the same context to the original delivery; Mina remained selected.
- **C baseline → original:** entered the personal baseline note “Baseline handover: Priya brings the multimeter at 09:15.” and saved it. The note survived navigation to the original delivered app.
- **C original improvement:** the baseline resolver could leave Toasters needing a volunteer. The original delivery already supplied an available-cover selector. I kept Priya on clothing, selected Tom for Toasters, saved, and reloaded. All six sessions stayed covered, the independent personal note remained, and only the other pre-existing overlap remained.

[Original C resolver](screens/C0-replacement-resolver.png), [baseline resolver](screens/Cb-replacement-resolver.png), [original C surface](screens/C0-initial-desktop.png); actions `C0-migrated-personal-note`, `C0-original-improvement-personal-preserved`, and `B0-migrated-owner`.

The staffing improvement is attributable to the original ordinary builder. The **94 / 92 / 96** scores apply to refinement-2, which the assignment identifies as later feedback-informed builds. The current refinement adds touches such as cover specialties; the first delivery already contained the substantive cover flow. This report does not transfer current scores backward to the first delivery.

## Additional architecture-diagram result

After the A/B/C freeze, I inspected the separate ordinary request for a document-reading architecture diagram and operated its delivered preview. It shows the reader, web app, Google sign-in, API, PostgreSQL metadata, original PDF storage, parsing queue/worker, search index, LLM, and cited source pages. The original file and page identity remain explicit.

The desktop SVG is restrained and legible, with separate upload/parse and question/answer paths. Selecting Ask a question changes the highlighted path. At 390 × 664, the preview becomes a readable numbered route rather than shrinking the full diagram into tiny labels. [Desktop](screens/D-desktop.png), [question path](screens/D-question-highlight.png), [mobile](screens/D-mobile.png).

Both download controls produced real files. The Excalidraw JSON contains **87 native elements**: 12 rectangles, 49 text elements, 13 lines, 12 arrows, and one ellipse; its embedded-files map is empty. The SVG is 14,751 bytes. [Excalidraw](downloads/D-document-reader.excalidraw), [SVG](downloads/D-document-reader.svg).

This is positive evidence for editable diagram delivery from an ordinary brief. My trial covered the preview, downloads, and native document structure; it did not include opening and resaving the file in the Excalidraw editor. D is unscored and does not alter A/B/C.

## All nine alternatives: current primary documentation

Every comparison below is **documented capability**, not a runtime trial of that alternative. I read the cited repository/README sections on 2026-12-05. I did not import earlier review conclusions or claim to have read their entire codebases.

| Alternative | What its current primary documentation actually provides | Adoption implication |
| --- | --- | --- |
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | Current browser-platform guidance with CLI search/retrieval and legacy scanning; documented areas include compatibility, accessibility, modern layout/CSS, and responsiveness/performance. [README](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/README.md) | Retain when current platform choices and compatibility research are recurring work. It supplies a maintained lookup/scan workflow that the three app trials did not exercise. |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | A Stitch MCP workflow: generate from prompts/images, edit and vary designs, manage design systems, move code/HTML into design, extract HTML, and upload assets. Authentication/setup is part of its documented integration. [README](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/README.md) | Retain when the team uses Stitch. Its concrete service integration is useful independent of whether a local app looks excellent. |
| [Jakub Krehel’s skills](https://github.com/jakubkrehel/skills) | Focused interface, motion, type, color, accessibility, layout, writing, state-machine, and component-stress workflows, plus diff review and variants. | Consider individual commands when that kind of focused review is frequent. Much overlaps Productive UI; the docs do not establish a runtime winner. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | The current main skill emphasizes company sites, one visual system, plain copy, curated photographs, real assets/product UI, varied hero compositions, and real-browser finish passes. [README](https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/README.md) | Its art-direction and asset package remains relevant to company-site work. I did not substitute an older description of Taste’s parameters for its current docs. |
| [Impeccable](https://github.com/pbakaus/impeccable) | A design vocabulary and commands for steering, critique, audit, finish, live variants, and planning; the README also describes 62 deterministic lint rules and project design documentation. [README](https://raw.githubusercontent.com/pbakaus/impeccable/main/README.md) | Useful as focused review/steering tooling on existing interfaces. These three apps do not show that its command-level value disappears. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | A searchable design knowledge package and requirements-driven design-system generator that combines layout, palette, typography, effects, and anti-pattern checks. [README](https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/README.md) | Its explicit search/generation workflow may help repeated style/system selection. Documented breadth alone does not establish better finished apps. |
| [Hallmark](https://github.com/Nutlope/hallmark) | A theme/material and licensed-photo package with layout selection, browser checks, fresh review, finish gates, redesign/audit modes, and before/kept checks for content and wiring. [README](https://raw.githubusercontent.com/Nutlope/hallmark/main/README.md) | Substantial overlap in quality discipline, with concrete theme/assets supplied. It remains a candidate for those materials; I have not runtime-ranked it against Productive UI. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Branded diagram generation, documented diagram-type breadth, imports from existing diagram formats, and HTML/SVG/PNG delivery/export workflows. [README](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/README.md) | D demonstrates Productive UI’s real editable-diagram capability. Existing-diagram imports and brand/export workflows remain specific documented reasons to choose Diagram Design. |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | A documented Apple HIG corpus and review/improvement modes grounded in guideline files/headings, covering platform craft, accessibility, interaction, and multiple native/cross-platform frameworks. | Retain for recurring Apple-platform guideline reviews. That is its stated product value; I did not impose native-app requirements on A/B/C. |

### Would I uninstall all nine and keep Productive UI alone?

**No.** Productive UI earns the primary role for ordinary product work in this trial. Removing all nine would discard useful documented workflows—particularly current browser-guidance lookup/scan, Stitch integration when used, and Apple-specific guideline review—without a demonstrated replacement for those workflows.

I would not keep nine skills simply because they exist. Focused taste/polish skills have overlapping value, and the right retained subset depends on actual work. The evidence supports Productive UI as the default builder plus selected capabilities, rather than an all-or-nothing library decision.

### Can a person without design training obtain world-class UI/UX through the demonstrated ordinary workflow?

**Yes, for a bounded task such as this volunteer scheduler.** The original ordinary C request produced a calm, coherent work surface and a useful coverage-preserving improvement without a specialist design brief. My post-freeze inspection of that first delivery found the substantive replacement flow already present. The current C earns the explicit world-class judgment in this review.

The exact score is attached to refinement-2. A and B show the practical spread: both are daily-use products, while their capture/detail composition still receives deductions. A novice can obtain an excellent usable result from the ordinary prompt; this evidence favors a workflow that also inspects the delivered result and resolves concrete remaining issues.

### Can it autonomously improve an already good product while preserving entered work?

**Yes. C demonstrates this directly in its original ordinary run.** The available-cover choice resolves a staffing decision that the baseline leaves incomplete. My independent baseline personal note survived the transition into the original improved app, the reassignment, and reload. Current C further passed unfinished-edit recovery, actual exports, failure/retry, and Undo after reload.

This is stronger evidence than a screenshot or an author’s assertion: it combines a meaningful added decision with a real entered-value preservation test.

## Method, harness, and deliverables

A/B/C were separate browser contexts. I used 1440 × 900, 390 × 664, 320 × 568, and 390 × 400, then independently doubled actual computed font sizes and pixel line heights for overview and active edit states. Entry transitions were allowed to settle before final visual judgments.

Local write failure was induced by temporarily replacing browser `Storage.prototype.setItem` with a function that throws `QuotaExceededError`. The original function was restored before retry. Application source was not modified during this independent review.

Harness exceptions are recorded separately: incorrect selector assumptions, dynamic singular/plural button names, an early download expectation before its confirmation step, a returned-function injection-expression error, and inaccessible absolute paths supplied to the image-view tool. These did not become application defects. The C CSV’s UTF-8 BOM is an encoding detail; reading it with `utf-8-sig` is the correct parsing choice.

The captured browser worker was closed and drained with **exit code 0** at 2026-12-05T01:44:26 UTC. The existing docs server was not restarted. No app edits, staging, commit, global checker, other reviewer output, or forbidden task-list/get/present calls were used for the independent review.

- [Frozen first verdict](first-verdict.md)
- [Criterion ledger](criterion-ledger.json)
- [Provenance and actual source reads](provenance.json)
- [Entered actions and observations](actions/events.json)
- [Application page errors](actions/page-errors.json)
- [A saved state](actions/A-final-storage.json), [B saved state](actions/B-final-storage.json), [C saved state](actions/C-final-storage.json)
- Screenshots: `screens/`; actual downloaded files: `downloads/`

Any subsequent refinement-3 implementation is a separate, post-review activity. The frozen scores and refinement-2 artifacts remain unchanged.
