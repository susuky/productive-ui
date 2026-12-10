# Atlas 500 — draft menu above exercise headers

## Result

The one-line stacking correction passes the matched native comparison at **390 × 844** and **320 × 568**. At the same point inside the overlapping Discard draft action, frozen 499 hits the exercise heading; candidate 500 hits the button. The popup keeps its existing stacking level of 2, and the exercise header changes from 3 to 1. Both widths have zero horizontal overflow. [Native comparison](../../../../evidence/v08/atlas-layer-500/03-matched-menu-layer.json)

| Viewport | Matched point | Baseline 499 | Candidate 500 |
| --- | --- | --- | --- |
| 390 × 844 | 156, 745.1015625 | H3; header receives the hit | BUTTON; Discard draft receives the hit |
| 320 × 568 | 156, 469 | H3; header receives the hit | BUTTON; Discard draft receives the hit |

The header and button rectangles are identical between each before/after pair. The existing popup input also accepts native focus. No original control value was edited during this comparison. The four selected menu frames are listed in [MATCHED-PAIRS.json](MATCHED-PAIRS.json).

## Change and source association

Only `apps/web/src/pages/PlanEditor.css` changes:

```css
.plan-form .plan-target-card > header { position:sticky; inset-block-start:0; z-index:1; background:var(--surface); }
```

| Role | Path |
| --- | --- |
| Frozen baseline 499 | `.artifacts/atlas-exercise-context-499/source` |
| Frozen candidate 500 | `.artifacts/atlas-layer-500/source` |
| Candidate build | `.artifacts/atlas-layer-500/dist` |
| Exact recipe | [PREPARED.json](PREPARED.json) |
| Public owner and source mapping | [SOURCE-MAP.json](SOURCE-MAP.json) |

The original 499 regression image and frozen source remain preserved. This author correction adds no independent product score.

## Completed checks

The build exited 0. TypeScript files are unchanged from 499; the build receipt records that a separate typecheck was skipped for this CSS-only correction. [Build receipt](../../../../evidence/v08/atlas-layer-500/01-builds.json)

Both matched accounts started empty and restored the same original native input: **409 records, 7 files, and 11 drafts**. Each followed the December 5 → December 19 reschedule. The resumed original draft, **Saturday — west room equipment plan**, retained its complete **2,264-character note**; all **118 native control values** matched between sources. Both exercise disclosure groups were open for the overlap comparison. The initial candidate setup and final matched imports remain separate receipts. [Matched imports](../../../../evidence/v08/atlas-layer-500/02b-matched-native-inputs.json) · [Native comparison](../../../../evidence/v08/atlas-layer-500/03-matched-menu-layer.json)

Reapplying the exact recipe reproduced all **1,476 files by direct byte comparison**: one changed CSS owner and 1,475 unchanged files; the helper exited 0. The Today captures at 1440 × 900 and 390 × 844 also recorded zero horizontal overflow. [Source replay](../../../../evidence/v08/atlas-layer-500/SOURCE-REPLAY.json) · [Today receipt](../../../../evidence/v08/atlas-layer-500/PRIMARY-TODAY.json)

## Retained initial failures

The first driver lookup used the schedule label **Saturday — Mixed C** as the template identity. The actual draft name is **Saturday — west room equipment plan**. The next attempt searched for a visible **Day templates** button at the mobile width, where the view selector is a combobox. Both were entry-selection failures; the source stayed unchanged.

The completed comparison used the verified native entry: **#/plans → Resume draft Saturday — west room equipment plan**. [FIRST-FAILURES.md](FIRST-FAILURES.md) preserves these initial attempts. [NATIVE-CHECKS.md](NATIVE-CHECKS.md) and [REPRODUCE.md](REPRODUCE.md) describe the successful entry and exact comparison.

The [public manifest](PUBLIC-MANIFEST.json) contains 25 exact paths: documentation, source preparation files, seven bounded receipts, and six selected application screenshots.
