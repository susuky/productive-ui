# Daily visual refinement 26

## Working brief

A daily user should recognize the next piece of work, see its scope, and begin without interpreting the layout. Preserve authored content, native editors, canvas import and history, existing persistence, saved navigation, and each product's established type and color identity. Use independent synthetic fixtures and isolated source copies.

## Composition choice

The eight composition previews use the same representative content at 1440 × 900 and 390 × 844. They are design studies, not product screenshots.

**Atlas A** retains the stacked workout card with its action after the plan. **Atlas B** brings the action and complete workout scope forward and shows recorded sets beside every exercise. B gives a person both a place to resume and enough context to understand today's session. The implementation carries B's reading order into the existing two-column desktop dashboard and phone card. It retains the pale workout surface, dark olive canvas, and existing health colors.

**Kanso A** keeps a separate featured card above the index. **Kanso B** gives the actual note index the primary visual role and emphasizes the continuation object inside it. B keeps new canvas and database work in the same visible sequence as documents and removes repeated framing. The implementation uses the existing opening action, original note data, a restrained paper surface, a serif continuation title, and complete first-sentence excerpts. Latest activity determines the default order; the most recently opened object receives continuation emphasis at its real list position.

## Implementation boundaries

Atlas changes TodayOverview.tsx, TodayOverview.css, and OverviewBlocks.tsx. The existing layout action now has a visible localized name and a matching accessible name; the phone header omits the device action that remains available in Health and More. The preview shows every exercise, recorded/total sets, and the same current or last set value already available in the session. Recovery uses the existing score-band wording. Narrow viewports release the reserved scrollbar gutter and reflow the exercise ledger.

Kanso changes KnowledgeDesk.tsx and knowledge-desk.css. All note kinds share one index. The full authored content, native editors, import, history, and persistence code remain available through their existing actions. No source file in either actual product repository is modified.

## Observed setup differences

The system Python did not contain Playwright, so screenshots use Kanso's installed Node Playwright. Atlas's first isolated runtime attempt identified missing connector imports; its source copy now includes the required connectors, migrations, and workers. Kanso starts its static frontend based on build availability at process startup; the initial candidate process started before its build existed, returned the API landing message, and was restarted after the build. Original tool failures, runtime logs, and the initial Kanso failure screenshot are retained.

## Rendered composition studies

| Product and route | Desktop | Phone |
| --- | --- | --- |
| Atlas A | [1440 × 900](../../../../evidence/v08/daily-visual-26/composition-atlas-a-1440.png) | [390 × 844](../../../../evidence/v08/daily-visual-26/composition-atlas-a-390.png) |
| Atlas B | [1440 × 900](../../../../evidence/v08/daily-visual-26/composition-atlas-b-1440.png) | [390 × 844](../../../../evidence/v08/daily-visual-26/composition-atlas-b-390.png) |
| Kanso A | [1440 × 900](../../../../evidence/v08/daily-visual-26/composition-kanso-a-1440.png) | [390 × 844](../../../../evidence/v08/daily-visual-26/composition-kanso-a-390.png) |
| Kanso B | [1440 × 900](../../../../evidence/v08/daily-visual-26/composition-kanso-b-1440.png) | [390 × 844](../../../../evidence/v08/daily-visual-26/composition-kanso-b-390.png) |
