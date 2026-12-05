# Final review — ordinary-final-cold-11

Reviewed 2026-12-05. Initial interface judgment frozen at **2026-12-05T00:18:42.329Z**.

## Acceptance decision

**I would install Productive UI as a default general product-design skill. I would not make it my sole UI/UX skill and uninstall all nine alternatives. The three delivered products reach a strong professional level; this set does not pass my world-class acceptance. It does demonstrate useful autonomous improvement of a functioning product.**

| Acceptance question | Answer | Decisive evidence |
|---|---|---|
| Install Productive UI as the sole UI/UX skill and remove all nine alternatives? | **No** | The package offers a good general workflow, while service integration, specialist asset/tooling and native-platform review workflows still have concrete reasons to remain available. The observed products also retain unresolved state and output inconsistencies. |
| Can a non-designer use an ordinary request to obtain world-class UI/UX? | **No for the demonstrated acceptance target.** | These candidates look authored and complete substantial real tasks. A covers Undo with its enlarged-text header, B silently exports a different owner from the visible queue, and C conceals retained unfinished work behind “All changes saved.” |
| Can it autonomously improve product experience? | **Yes, within this observed small-product scope.** | C now retains interrupted edits that the original loses; B repairs substantial actual-text overflow; A removes redundant filter clearing and improves first-use clarity. A also introduces a text-enlargement regression, which the final verification should catch. |

The exact missing condition is **coherence across the ordinary task's adjacent states and outputs**. A creation button, a pending owner, a saved indicator and a downloaded file all belong to the same experience. Each must continue to make sense when the person leaves the editor, enlarges text or hands the output to someone else.

## Frozen interface verdict

| Candidate | Score /100 | Visual craft /25 | Workflow /25 | First impression | Daily-use decision |
|---|---:|---:|---:|---|---|
| A — 回甘 coffee journal | **91** | 22 | 25 | Warm paper, clear serif hierarchy, restrained coffee illustration and a memorable recipe detail | I would use it for local tasting notes; repair the enlarged header |
| B — Release queue | **89** | 23 | 18 | Quiet, precise scan hierarchy and direct owner assignment | Correct pending/export semantics before relying on handoff |
| C — MEND Saturday rota | **92** | 24 | 25 | The strongest operational composition, with an actionable overlap inside a distinctive community product | I would use it for the event; expose retained draft state and repair enlarged time controls |

[The complete frozen verdict](first-verdict.md) and [criterion ledger](criterion-ledger.md) contain every point deduction. The weights are visual craft 25, information architecture 15, workflow 25, continuity/recovery 15, responsive/text behavior 15 and keyboard 5. These awards were made before reading source, the current skill, competitor documentation or original delivered apps. They have not been revised to fit the later comparison.

### Why the positive judgment is deserved

A completes a whole personal routine. I entered a new cup with a long CJK name, a custom flavor, a keyboard-selected rating and a full recipe. I left unfinished input, reloaded and resumed it. I saved, searched, favorited, repeated, archived, restored, exported and imported actual records into another fresh context. The repeat preserved the useful bean and brew parameters while giving the next tasting its own note and rating. The useful result survives beyond the attractive detail screen.

B exposes two plausible working paths: immediate inline assignment for quick queue work and explicit saving within details. Pending edits survive leaving, visiting another release and reloading. A deliberately failed storage write keeps the assignment and offers Retry. The successful retry persists after reload. Filtering, search recovery and archive/Undo complete correctly.

C preserves an entered handover note and existing undo history through a title/note edit, save, reload and Undo. Its conflict sheet allows a volunteer to remain on one session while assigning available cover to the other. The result survives reload, keeps every session staffed, reduces overlaps and carries the actual assignments and handover notes into CSV and shareable HTML. I opened the downloaded HTML and inspected the rendered result.

The visual judgment is also substantive. Each app chooses a recognizable character suited to its work. The journal gives coffee and tasting prose an editorial form. The queue earns its density through alignment and clear exceptions. The rota keeps times, repairs, notes and people together. Frequent actions appear where their objects are used. These are convincing small products.

### Why world-class acceptance stops

The remaining problems affect ordinary decisions:

- **A — readability and recovery:** at 390×664 with actual text sizes doubled and page scale 1, “記一杯” wraps over the remove-example notification and its Undo action. [Evidence](A-16-200pct-text-viewport.png).
- **B — handoff accuracy:** change REL-106 from Mina to Nora in details, leave through Queue without Save, see Nora in the queue, then Export CSV. The actual file contains Mina. The export notice reports success without resolving or explaining this difference. [Visible queue](B-15-pending-closed.png), [downloaded file](B-pending-export.csv).
- **C — trust in saved state:** close an unfinished title/note edit and reload. The main schedule says “All changes saved”; reopening that session reveals the retained unfinished edit. The person must remember where the pending work is. [Closed state](C-04-draft-reload.png), [resumed draft](C-05-reopened-draft.png).
- **C — reading an editable value:** enlarged time text remains in narrow native time fields, clipping AM/PM against the clock affordance. [Evidence](C-18-200pct-complete-modal-viewport.png).

These are concrete finishing requirements. Their remedy is small enough to be practical and consequential enough to affect acceptance.

## What actually improved over the originals

The later [baseline comparison](baseline-comparison.md) replayed the same tasks and own content in fresh contexts.

### C delivers the clearest continuity gain

The original loses unfinished title and note changes after Escape and reload. Refinement-1 retains them. This removes actual repeated entry and protects the organiser's handover work.

The same final six-session schedule at 1440×900 and scrollY 0 shows five fully visible rows in the original and six in refinement-1. Typical row height falls from 127.11 to 104.11 px; the sixth row ends at 877.34 px instead of 1015.34 px. Titles, times, assignments and notes remain present. [Original](C0-matched-top-desktop.png), [candidate](C-matched-top-desktop.png).

The stay-and-cover conflict operation already works in the original. Refinement-1 improves its presentation and adds cover skills; it should receive credit for preserving that capability and for the new continuity gain.

### B repairs a real enlarged-text failure

With Blocked selected, the same export notice, 390×664, actual text ×2 and scrollY 0, the original document is 540 px wide and the heading starts at y = −19.89 px. The candidate document remains 390 px wide and the heading starts at y = 8 px. The title and filters reflow instead of clipping. [Original](B0-matched-text-top.png), [candidate](B-matched-text-top.png).

The retry flow and retained pending assignments already work in the original. The visible-owner/CSV discrepancy also exists there. Refinement preserves the strong mechanics and improves composition, while leaving the most consequential data-state gap open.

### A clarifies first use, with a new header defect

The original already completes the capture, resume, repeat and transfer routine. Refinement-1 makes examples clearer, removes duplicate Clear filters controls and compacts the same own-cup mobile detail from 885 to 825 px.

At doubled text, the original header keeps creation and its notice separate. The candidate improves filter reflow while moving its creation action over the notice. [Original](A0-10-200pct-text-viewport.png), [candidate](A-16-200pct-text-viewport.png). This is a refinement regression, not a shared original flaw.

The practical autonomy finding is therefore **useful improvement with incomplete final verification**. C prevents lost input, B restores usable reading at larger text and A improves navigation clarity. A final pass following the changed path into its neighboring state would have found the header regression. B's export demonstrates why inspection must continue through the downloaded artifact.

## Current Productive UI package: strengths and execution gap

Only after freezing the interface judgment, I read the current main skill, all 17 reference chapters and both bundled scripts. Copies in this directory carry the `source-current-` prefix. The source was read between approximately 00:19 and 00:31 UTC. I did not read earlier reviews, project grades or study conclusions.

The package gives a strong general design-engineering workflow:

- Infer the ordinary task and choose an actual composition, type relationship and material character.
- Compare materially different alternatives for consequential work using the same content.
- Preserve the original product's successful identity and behavior.
- Own the whole interaction through pending, failure, save, return and actual output.
- Review narrow and short windows, long content, keyboard operation and actual text enlargement.
- Rank further improvements by recurrence and consequence; keep a compact product note.
- Separate geometry, timing, visual preference and completed outcomes when evaluating a change.

Those instructions align with the best parts of the products. They are also specific enough to identify the remaining gaps. `interaction.md` says pending work should be visible at its item. `frontend-engineering.md` ties saved feedback to the real storage boundary and explicitly calls for independent text enlargement. `review.md` requires following the action to its result. `design-systems.md` asks views to agree on pending and saved meaning. The three failures are failures to carry those rules through all relevant paths.

The two bundled scripts are useful, inspectable tools. `audit-interface.mjs` checks rendered text, names, contrast, target sizes and overflow. `measure-workspace.mjs` reports clipped geometry and sampled pointer reachability. Their implementations distinguish geometry from painted coverage. Neither function compares an owner displayed in a list with an owner serialized to CSV. That comparison requires exercising the actual product and opening its output, as this review did.

The missing improvement is therefore **execution discipline at the last transition**, rather than another broad design principle. Use the already written rules on the real result: finish the edit, leave, reopen, export, inspect, enlarge while feedback is present, and confirm the neighboring action still receives the click. Preserve the original result and re-review the repair separately.

## Comparison with all nine alternatives

The sources below are the maintainers' current primary documentation, retrieved on 2026-12-05 after the cold verdict. Their README capability descriptions are treated as documented workflows. Runtime judgments in this report come from operating A, B, C and their originals. No competitor generation was run in this review.

| Alternative and primary source | Documented capability with a concrete reason to retain it | Productive UI relationship and decision |
|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Searchable, maintained web-platform guidance, CLI retrieval and legacy scanning, browser support and modern native patterns | PUI supplies a broader product workflow and primary-doc links. Keep this specialist when implementation depends on evolving browser capabilities or compatibility; removal loses its packaged lookup and migration workflow. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Stitch service operations: generate/edit variants, extract HTML and design systems, upload code-derived designs, and turn Stitch screens into framework components | PUI can direct design decisions. The reviewed package has no equivalent Stitch service pipeline. Retain it when the project uses Stitch; otherwise this is an unused integration rather than an aesthetic competitor. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Focused typography, motion, layout, color and accessibility treatments; component state/stress pages, variants and an autonomous project-improvement workflow | High overlap with PUI's general craft and refinement work. This is a sensible consolidation candidate after a matched motion/component task. The current review gives no observed superiority ranking between the two. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Company-site composition kit, starter assets, trade-specific art direction, bundled photographs and browser finishing checks | PUI describes choosing or creating suitable assets and rendering alternatives. Keep Taste where the packaged site/asset workflow is useful; the three local utilities do not exercise that delivery surface. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Focused refinement commands, browser overlay for in-place variants, source writeback and an automatic design detector/hook workflow | PUI covers the core critique/refine process with two read-only inspection helpers. Removing Impeccable gives up its live iteration and automated hook surface; those operations were not reproduced here. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable style, palette, typography and product-rule data, with stack-aware design-system generation | PUI makes task-based design decisions through compact references. Catalog breadth is useful when systematic retrieval is the job. For these three apps I would default to PUI; a blanket replacement still needs the catalog-driven task exercised. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Theme and licensed-photo kit, staged theme choice, browser lint and preservation-oriented redesign workflow | PUI has comparable art-direction and preservation principles. Keep Hallmark when its concrete theme/photo tooling earns its place. No branded company-site comparison was operated in this batch. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Editorial HTML/SVG diagrams, specialized type references, source-format import and packaged export/geometry tools | PUI's diagram chapter teaches topology, editable models, selection and export inspection. It does not bundle this import/export toolchain or type-specific gallery. Retain Diagram Design for publication diagrams and migration from existing diagram sources. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | A refreshable HIG reference corpus, platform convention review and cross-framework code-audit guidance | PUI provides native flow recipes and links for Apple, Android and Wear OS. Keep the Apple specialist for detailed native review. This batch exercised browser layouts and controls; native runtime completion remains an explicit acceptance task. |

Raw primary-document captures are `competitor-*-README.md`; exact URLs, response statuses and retrieval timestamps are in [competitor-source-provenance.json](competitor-source-provenance.json). Every capture returned HTTP 200. These sources establish what each project offers, without converting its self-description into a quality grade.

### My actual installation choice

I would set Productive UI as the default for building and improving product flows. I would keep specialist workflows available for browser-platform work, Stitch projects, publication diagrams and native Apple review. I would choose among the overlapping craft/site tools according to actual work, then consolidate after a same-task comparison.

An all-nine removal decision would discard concrete tooling before its replacement is completed: Stitch project synchronization, diagram conversion/export, maintained platform lookup, native guideline auditing and asset-assisted company-site production. The consequence is additional manual setup or a missing workflow when one of those jobs arrives.

## What a passing next result looks like

The next pass should close the observed gaps in the delivered products:

1. **A:** at 390×664 with actual text ×2, keep creation, notice and Undo separately readable and clickable. Preserve the improved filter wrapping and the completed own-cup routine.
2. **B:** make pending owner state visible in the queue and define what Export does with it. The person should understand whether the file contains saved values or committed edits before receiving it. Reopen the CSV and confirm the chosen semantics for REL-106. State the all-record scope at the existing export action.
3. **C:** show where unfinished work remains after closing the editor; reserve “All changes saved” for a state consistent with that message. Keep exact notes, history and conflict coverage. Let enlarged time fields display their complete values.
4. **General acceptance:** run the same ordinary brief with independently operating builders, fixed conditions, a no-skill control and the relevant specialist. Compare the actual task with a strong mature reference, preserve the first blind judgment and retain losing attempts.

For the present three apps, the first three items are the concrete finishing work. For a sole-skill and world-class claim, the fourth supplies the comparative acceptance evidence across the replacement jobs.

## Evidence and runtime

- [Frozen first verdict](first-verdict.md): original timestamp, ledger, first impression and daily-use judgment.
- [Criterion ledger](criterion-ledger.md): all six criteria and exact deductions.
- [Baseline comparison](baseline-comparison.md): matched original/candidate outcomes and geometry.
- [Raw runtime](raw-runtime.jsonl): timestamped commands, snapshots, measurements, errors and actual file contents.
- [Initial runtime provenance](runtime-provenance.json): browser, process, viewports and cold-review boundary.
- [Final runtime provenance](final-runtime-provenance.json): completed coverage, observed setup/automation corrections and closure.
- Actual exports: A/A0 JSON, B/B0 CSV, C/C0 CSV and shareable HTML.
- Screenshots named A/B/C cover the frozen candidate phase; A0/B0/C0 cover the later original comparison. Explicit `viewport` images show active short-window dialogs without full-page stitching artifacts.

One owned Node Playwright worker used fresh browser contexts for each product and original, plus independent A import contexts. Chromium 159.0.8154.6 and Node v24.15.0 ran against the already running server at port 5840. The browser was headless. The tested short viewport models reduced available height; no physical software-keyboard behavior or native assistive-technology session is claimed.

No app source, prior review or implementation rationale was consulted before freezing. The apps and server were unchanged. All new files are confined to this review directory. No hashes or integrity mechanisms were added.
