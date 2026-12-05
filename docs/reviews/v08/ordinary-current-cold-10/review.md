# Productive UI — independent ordinary-prompt review

Reviewer: ordinary-current-cold-10. First verdict frozen **2026-12-04 22:42:52 UTC** in [first-verdict.md](first-verdict.md). This report preserves that verdict and adds a criterion ledger, permitted source provenance and official alternative-skill scope comparison.

## Acceptance answers

| Question | Decision | Evidence-driven meaning |
|---|---|---|
| Uninstall all nine alternatives and keep ONLY Productive UI? | **No** | I would use Productive UI as the general default for product UI work. I would retain specialist tools for Stitch integration, current browser-platform APIs, Apple-specific conventions and diagram import/export. The general art-direction alternatives overlap substantially; these runs establish a strong default choice, not a comparative ranking of their actual outputs. |
| Can a non-designer get world-class UI/UX from ordinary prompts? | **Bounded Yes** | A's coffee capture/retrieval/rebrew loop and C's focused cover-assignment loop meet that bar in the operated scope. B is useful and preferable to baseline, but its large-text layout has a clear defect. Across all three, consistently world-class delivery is **No**. |
| Does it autonomously improve a previously good experience while preserving work? | **Yes, demonstrated by C** | It discovered and completed the next operational step after overlap resolution: filling the session that would become unstaffed. Existing notes, times, sessions and history survived; reload retained the paired assignments; one Undo restored the exact entered-work state. |

Daily-use judgement is **Yes for A, B and C**. Baseline preference is **App for B and C**. A has the strongest new visual identity; C has the most convincing targeted improvement.

## Criterion ledger /100

Scores are manual judgements of the operated interfaces. Observable behavior and visual judgement are both represented. No builder test outcome or claimed benchmark supplies points.

| Criterion | Weight | A: Coffee | B: Release queue | C: Planner |
|---|---:|---:|---:|---:|
| Visual composition, hierarchy and product character | 25 | 22 | 21 | 22 |
| Fit to the ordinary request and completed main task | 25 | 25 | 25 | 25 |
| Interaction effort, context and state clarity | 20 | 17 | 16 | 18 |
| Narrow/short layouts and enlarged-text behavior | 15 | 13 | 8 | 13 |
| Recovery, persistence and preservation | 10 | 10 | 10 | 10 |
| Names and keyboard behavior in exercised controls | 5 | 5 | 5 | 5 |
| **Total** | **100** | **92** | **85** | **93** |

### A deductions: 8 points

- **Visual −3:** the long bean title and illustration take a substantial part of the mobile detail before recipe values; secondary metadata is small and quiet. The overall direction is distinctive and coherent, with room to tighten repeated use.
- **Interaction −3:** two clear-filter actions appear in one empty state, and the action retains the favorite scope despite broad wording. These are avoidable ambiguities in the exact retrieval task.
- **Adaptation −2:** doubled text truncates current select labels, and fixed form framing leaves little working body in the short viewport. Save remains reachable and the task remains usable.

### B deductions: 15 points

- **Visual −4:** strong organization and density, conventional visual character. It is a well-made operating table rather than an exceptional composition. The selected detail is clear and consistent.
- **Interaction −4:** one field has immediate save in the list and explicit save in detail; persistent export/restore notices occupy a separate mobile row above work. Draft retention and explicit status substantially reduce the cost.
- **Adaptation −7:** at 390px with doubled text, document width becomes approximately 545px, filter controls extend offscreen, and the fixed header crowds the title. Normal 390px and 320px layouts worked.

### C deductions: 7 points

- **Visual −3:** a strong inherited composition, with modest additional visual craft in the new cover state. The improvement is mainly operational.
- **Interaction −2:** specialization is available only after selecting a proposed replacement, and canceled note edits have no retained draft.
- **Adaptation −2:** the short dialog preserves actions but the two-session decision spans its scrollable body; the selected keep-session context can sit outside the currently visible cover card. The 320px form remains usable.

The keyboard row covers the exercised named controls, focus return, native dialog behavior and B's search shortcut. The ledger is scoped to headless Chromium operation, not an assertion about unoperated native clients or assistive-technology combinations.

## Findings with reproducible consequences

### F1 — B: enlarged text breaks queue reflow

**Priority: high usability repair.** Normal-size mobile works. In a 390×664 viewport, double each element's computed font size while keeping the viewport and layout widths fixed:

```js
const elements = [...document.querySelectorAll('body, body *')];
const sizes = elements.map(el => parseFloat(getComputedStyle(el).fontSize));
elements.forEach((el, i) => {
  if (Number.isFinite(sizes[i])) el.style.fontSize = `${sizes[i] * 2}px`;
});
```

Observed `innerWidth = 390`, `document.documentElement.scrollWidth = 545`. Ready and Archived extend outside the viewport; title text crowds the header. This is a declared text-only stress method, not a page-zoom measurement. Repair the filter container's wrapping/overflow behavior and make header height follow enlarged content.

Evidence: [b-text200.png](b-text200.png), probe `text-size200-and-B-unsaved`. The exact first result is preserved.

### F2 — A: duplicate clear-filter controls and ambiguous reset scope

1. Select 值得再喝.
2. Search for 不存在的風味.
3. Observe two 清除篩選 controls, including the extra action below the empty-state block.
4. Activate clear filters: search clears, favorite scope remains selected.

The result is recoverable through 全部. A single action whose wording explicitly matches its scope would be clearer. The post-verdict targeted source read confirms `resetFilters()` changes `q`, `method` and `note`, while favorite/all state lives in `view`.

Evidence: [a-09-320-empty.png](a-09-320-empty.png), probes `mobile-small-corrected-and-invalid-time` and `small-layout-and-persistent-note`; source `new-product/app/app.js` function `resetFilters`.

### F3 — B: mobile notification framing consumes working space

After restore or export, a notification stays above the list/detail until dismissed. In the 390px detail this takes an entire extra row. The feedback is accurate; the remaining opportunity is to attach transient success to the relevant control or existing status area.

Evidence: [b-06-mobile-filter.png](b-06-mobile-filter.png), [b-12-draft-settled.png](b-12-draft-settled.png).

### F4 — C: replacement choice could reveal expertise earlier

Choosing Priya for Clothes exposes Available cover on Toasters. The options initially show names. Selecting Tom reveals Cycles & mechanical repairs. An organizer choosing between people needs that information during comparison. Showing specialization beside candidate names would reduce trial selection.

Evidence: [c-11-uncovered-app.png](c-11-uncovered-app.png), [c-12-cover-320.png](c-12-cover-320.png). This is a refinement opportunity; assignment, persistence and Undo succeeded.

## What worked especially well

### A: the actual coffee loop

A complete cup included Taiwan / Alishan bean identity, roaster, process, roast, five stars, favorite, custom 桂花烏龍 flavor, tasting notes, 18g coffee, 270g water, 91°C, 2:50, grinder setting and pour steps. Draft close/reopen and reload retained it. Search by the custom flavor plus favorite retrieved it. Rebrew carried bean/recipe but cleared new-cup assessment. Archive + restore worked.

Nine exported notes imported into a fresh context without duplicating the six sample IDs, persisted after reload, and remained present after malformed JSON was rejected. A failed local write kept the form and input open, then Retry succeeded after storage was restored.

Evidence: [a-01-desktop-initial.png](a-01-desktop-initial.png), [a-05-saved-mobile-detail.png](a-05-saved-mobile-detail.png), [a-14-import-error-settled.png](a-14-import-error-settled.png), [a-export.json](a-export.json).

### B: frequent work becomes immediate

The baseline reserves a large default-empty detail pane. The app instead shows release notes and inline ownership in the full queue. All eight releases fit at 1440×900. Inline assignment survives reload. Blocked + owner search works. Archive/Undo works. Previous/next navigation retains pending ownership, and reopening after reload displays Unsaved changes. Export uses saved values, not the pending draft. Local write failure retains selection and offers inline Retry.

Evidence: [b-01-desktop-initial.png](b-01-desktop-initial.png), [b-02-baseline-desktop.png](b-02-baseline-desktop.png), [b-07-320-list.png](b-07-320-list.png), [b-12-draft-settled.png](b-12-draft-settled.png), [b-export.csv](b-export.csv).

### C: the new step completes the user's decision

The first main-page and ordinary editor observations matched the baseline. The improvement becomes visible only after choosing the overlap resolution that creates an uncovered session. Baseline reports the vacancy; app offers available people within that session card. Tom and Elliot appear, time-conflicting Marta does not.

Selecting Tom, saving both assignments, and reloading produced one fewer overlap while retaining six staffed sessions. Original session notes and times stayed unchanged. One Undo restored the exact entered-work sessions/history. An independent edit to the existing s4 note persisted and could be undone. Invalid time and failed storage kept useful input. At 390×360, Cancel and Save assignments remained within y292–336.

Evidence: [c-11-uncovered-baseline.png](c-11-uncovered-baseline.png), [c-11-uncovered-app.png](c-11-uncovered-app.png), [c-12-cover-320.png](c-12-cover-320.png), [c-13-cover-short.png](c-13-cover-short.png), [c-export.csv](c-export.csv).

## Frozen skill and provenance

The first verdict was saved before reading the skill or provenance. Afterwards I read only the permitted current-input skill tree, the three registration/TASK records, app-file identity metadata, and a targeted source portion supporting my observed A filter finding. I did not read builder README/DESIGN/DECISIONS, author test outcomes, prior reviews, source diffs or parent conversation.

Frozen skill inspected: `docs/studies/current-input/new-product/input/productive-ui/SKILL.md`, plus relevant sections of its accessibility, refinement, platforms and diagrams references. The core routes new, existing and mature work differently; asks the builder to operate real workflows, preserve context/work, and inspect ordinary/narrow/error states. Its accessibility chapter explicitly calls for content/functionality at 200% text. B's failure is an execution gap against that instruction.

All three registrations declare the ordinary prompts, fresh builder contexts, a complete skill snapshot before generation, no builder interventions, and base commit `f8a89c1802b31a7e30b20b1612bb1734c5d3fd40`. Registration times are 2026-12-04 21:50:14.622425, .625600 and .628900 UTC for A/B/C respectively. These are provenance declarations; reviewer operations supply the result evidence.

Project root: `/home/nvidia/ping/productive-ui`. Served from the existing docs server on port 5840. Browser: Chromium **159.0.8154.6**. Exact source paths, sizes, modification times, prompts and registration records are in [source-provenance.json](source-provenance.json).

| Build | Served directory | Source files observed |
|---|---|---|
| A | `/studies/current-input/new-product/app/` | app.js 29,438 bytes; index.html 10,152; styles.css 24,418; mark.svg 301; sw.js 782. Latest app source modification 22:15:59.760 UTC. |
| B | `/studies/current-input/existing-product/app/` | app.js 14,230 bytes; index.html 2,036; styles.css 14,297. Latest modification 22:20:03.550 UTC. |
| C | `/studies/current-input/continuation/app/` | index.html 8,642 bytes; assets/app.js 29,237; assets/style.css 27,151. Latest modification 22:21:15.603 UTC. |

Both baseline URLs use the sibling `baseline/` directory. C's entered-work fixture was `continuation/baseline/entered-work.json`. No app/baseline source, shared service or git state was changed. No hashes or new integrity mechanisms were created.

## Nine alternatives: official scope comparison

Official README/source overviews were inspected only after the first verdict. The table supports the adoption decision by capability scope; it does not score alternative implementations.

| Alternative | Official capability relevant to adoption | My use decision |
|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Search/retrieval of current browser APIs and compatibility guidance; a separate Chrome-extension pack covers Manifest V3 and extension APIs. | Retain for platform implementation and extension work. |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Stitch project uploads, generated/edited variants, design-system operations, code-to-design and React/React Native conversion. | Retain when the actual workflow uses Stitch. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Focused motion, typography, color, accessibility, layout, writing and interface-review skills. | Optional craft-specific reference; Productive UI can be the general default. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Art-direction assets and scripts for type/palette/layout/photo selection, effects and browser checks. | Optional alternate visual direction and asset workflow. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Named steering/review/finishing commands and live element variants, with project/design context files. | Optional specialist steering workflow; broad scope overlaps. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable design styles, palettes, type pairings, chart types, platform stacks and industry-oriented design-system generation. | Optional structured catalog when selecting a system or stack. |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Theme/material and photo resources, custom direction, rendered lint and fresh review; named redesign/audit flows. | Optional visual exploration/catalog. |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Editorial HTML/SVG diagrams, imports from existing diagram formats, standalone SVG/PNG export. | Retain for diagram conversion and publishing workflows. |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | Apple HIG-oriented reviews, platform conventions, cross-framework guidance and specialized audit modes. | Retain for Apple/native-specific review. |

Productive UI's frozen platform and diagram chapters cover relevant principles, state, keyboard, native adaptation and export inspection. The three operated cases are web data tools. The observed basis for general adoption is strong; dedicated integrations and specialist reference collections remain useful on their own tasks.

## Evidence and corrections

[probe-log.jsonl](probe-log.jsonl) retains every original browser probe, its failure or success, and subsequent corrections. The first report write via stdin was rejected for input length before execution; the successful new-file write is the first saved verdict. No failed attempt was erased.

Preserved corrections include accessible-name locator mismatches, A's hidden list while mobile detail was open, different surfaces after Archive Undo, early file-import observation before parsing completed, C's singular-to-plural save label, and B screenshots caught during entry animation. `b-12-draft-settled.png` supplies the stable replacement. Full-page sticky/modal compositing is not treated as a product defect; short-dialog conclusions use viewport captures.

The actionable next work is small: reflow B's enlarged-text controls/header, resolve A's duplicate/ambiguous filter reset, and expose C's candidate specialization earlier. The first verdict and original builds remain the evidence baseline.
