# Atlas design 457 — exact input and route log

## Input and outcome target

Natural request, unchanged:

> training-atlas 越看越不順眼。美學與視覺設計要第一眼很哇賽；讓沒有設計背景的人只靠這個 skill 做出世界級 UIUX。不要多餘標籤與解說，layout自己說明；有入口的次要功能不可又佔整列。

Person and goal → a person returning to daily strength training who wants a beautiful, legible working product.
Working object → the actual active workout and its next set, or the actual saved program with an unfinished draft.
Next decision → continue or review that workout; resume the named program draft.
Completed result → the native workout or plan record is correctly continued and remains available after returning.
Device → 1440×900 desktop, 390×844 phone, 320×568 narrow phone, and changed active layouts with enlarged text.
Work that must survive → all original records, native lifecycle, full names, recorded/planned counts, loads, units, per-hand/per-side context, dates, notes, media, drafts, menus, actions, saved overview layout and responsive disclosure.

## Cold start and selected Skill route

1. Read WebCodex task mechanics (c4/webcodex-tasks).
2. Created task 9cc239b0ebfa4b0aa481f86b42944f54 in local/productive-ui.
3. Read only the neutral docs/reviews/v08/actual-refinement-447/REVIEWER-START.md for the entry/source/state paths.
4. Opened the nine images enumerated in FIRST-REACTION.md: freeze Today and Plans at 1440/390/320, then state-aware-active at the same widths.
5. Sealed FIRST-REACTION.md before opening the candidate Skill and before product authoring.
6. Read docs/reviews/v08/skill-refinement-453/candidate/SKILL.md.
7. Read its references/refinement.md for the existing product improvement; references/art-direction.md for the unresolved composition; references/reference-examples.md to select a craft and behavior relationship.
8. Inspected frozen447 source only: TodayOverview, OverviewBlocks, OverviewStrength, AthleteProgress, Plans, PlanLibrary, relevant current style cascade, native font definitions, and the Overview chart entry.
9. Authored A-PATCH.json and B-PATCH.json as complete old_text/new_text operations. Every existing-file old_text matched once before staging.
10. After root released its controller, received explicit authorization for one owned 457 controller and runtime. Applied both complete patches to separate frozen447 copies, then used the original package build commands.

Automatic workspace inventory exposed historical filenames. No previous critique, historical score, other UI Skill, or author review document was selected or opened. Transport and launcher code from 447 was subsequently read solely for the one authorized runtime.

## Source and assets

Frozen input: .artifacts/actual-refinement-447/next/atlas-source.

A target: .artifacts/atlas-design-457/a/source.
B target: .artifacts/atlas-design-457/b/source.

Existing locally supplied typefaces are Atlas Display (Saira Condensed SemiBold) and Atlas Sans (Albert Sans). Existing exercise media and icons are reused.

Each direction changes only:
- apps/web/src/components/TodayOverview.tsx
- apps/web/src/components/OverviewBlocks.tsx
- apps/web/src/pages/Plans.tsx
- apps/web/src/pages/PlanLibrary.tsx
- apps/web/src/components/Atlas457.css (new)

The two count spans separate the existing recorded numerator, planned denominator and existing recorded-set label. Domain logic, Continue/Review branching, completion, workout mutations and plan draft ownership remain native.

## References and actual inspected relationships

QLab documented masthead:
- https://qlab.app/docs/v5/fundamentals/workspace/
- https://qlab.app/docs/images/qlab5/workspace/masthead.png
- Actual downloaded image viewed at evidence/v08/atlas-design-457/references/qlab-workspace.png.
- Observed in documentation, not operated. Transfer: an action remains attached to the exact current object's identity and note, with utility controls subordinate.

Pulse craft frame, selected through the candidate's reference index:
- https://ui.oiloil.org/en/works/pulse/
- https://ui.oiloil.org/works/pulse/img/view-1.webp?v=9de6c416
- Actual downloaded image viewed at evidence/v08/atlas-design-457/references/pulse-view-1.webp.
- Observed static frame, not operated. Transfer: one actual deciding quantity receives typographic character, while units and supporting values have clear alignment. The decorative scale/ring and large hero were not transferred.

The web tool's first image request returned only an ImageDisplayed text marker. Root downloaded the exact originals using its existing controller; only after the native file view_image calls were these references treated as visually observed. Retrieval details remain in references/RETRIEVAL.json.

## Two composition hypotheses

A — Training workbench:
- Desktop: session and recent records share the left working column; exercise progress and the native training chart occupy the right evidence column.
- Existing masonry row sizing keeps each column close to its preceding work, including the shorter all-sets-recorded state.
- Plans: the first actual pending program is the main object at left, with remaining programs arranged as a compact two-column shelf.
- Phone: one complete session surface, next action and existing disclosure, then progress and records.

B — Training journal:
- Desktop: a full-width open session with the actual count in its margin; recent records and chart form the broad main column, with progress in a narrow side column.
- Phone default reading order: session → recent records → progress → chart.
- Plans: continuous open rows; full dates align in a separate column, and resume draft occupies its program's existing row.
- The root default order changes only for B. Native saved custom order and widths continue to take priority.

No final direction is selected until both painted outputs and daily actions are inspected.

## Native branches for matched comparisons

Both A and B receive the same exact complete input for each pair:
- .artifacts/actual-refinement-447/handoff/natives/40-author-complete.atlas
- .artifacts/actual-refinement-447/handoff/natives/441-30-main-after-work.atlas

The complete40 and active441 branches remain in separate origins and states. The recipient410 continuation is not used.

Root's native inspection found no overview_layout preference anywhere in the complete40 input. Its observed result is evidence/v08/atlas-design-457/input-overview-preference.json. No fixture-specific preference override is added.

## First failures retained

- Initial broad tool discovery and workspace output were unnecessarily verbose; subsequent outputs were limited to relevant data.
- One code-mode read batch had a JavaScript parenthesis syntax error; no file mutation or process occurred.
- An intentional interruption cleared transient code-mode stores. The four original TSX files were reread to recover exact patch strings; the sealed first reaction and prior decisions were retained.
- The first controller-start request used an absolute cwd and failed with INVALID_ARGUMENT / path outside permitted workspace before any process started. The next request used the project-relative cwd "." and started the single intended controller.
- Runtime build, paint and interaction failures will be retained as first-failure-*.json and associated images by the owned controller.

## Runtime ownership

Owned process: 9d213fd7d4004cb4b543373b16386905.
Controller: docs/reviews/v08/atlas-design-457/controller.mjs.
Exactly one controller, one X457 display, and one Chrome persistent context are used. Separate local origins preserve branch identity.
Runtime child logs and local access files stay under .artifacts/atlas-design-457. No access values are written to public evidence.

At this note's creation, both patches have been applied and actual tsc/Vite work is running. No successful build, rendered outcome, native transfer or interaction result is inferred.
