# Ordinary products — second refinement

Implemented from frozen [review 11](../ordinary-final-cold-11/first-verdict.md). Original outputs and refinement 1 remain unchanged.

## Observed results

| Case | Before | After |
| --- | --- | --- |
| Coffee, 390 px, actual text ×2 | Creation button ends at y129.20; notice begins at y80 | Button ends at y131.20 within the y142.20 header; notice begins at y152.20 |
| Coffee, 320 px, actual text ×2 | Same header/notice overlap | Contained controls, notice in flow, document width 320 px |
| Queue pending REL-106 | List Nora, actual CSV Mina, no pending marker | Unsaved marker; explicit Save & export produces Nora and persists it |
| Queue filtered export | Three blocked releases visible; eight exported | Three blocked releases exported, with their notes |
| Queue failed export save | No matching resolution flow | Draft retained, exact error and Retry, no misleading file |
| Queue visible rows | 8 / 5 / 4 at 1440 / 390 / 320 | 8 / 5 / 4 at identical content and viewport |

[verify-ab.mjs](verify-ab.mjs) records 19 passing checks and no application errors in [observations.json](observations.json). Text stress doubles initially computed font sizes with page scale 1. The notification is present before enlargement. It also completes export with enlarged text on a 390 × 400 viewport.

[Before pending CSV](queue-before-pending-export.csv) · [After resolved CSV](queue-after-pending-export.csv) · [Filtered CSV](queue-after-filtered-export.csv) · [Short/enlarged export](queue-after-short-enlarged-export.csv).

The unchanged shared queue-v1.4.5 evaluator passes **11/11**: [actual report](../../../arena/runs/queue-v08-current-input-refinement-2.json). Its original eight-record fixture and checks are preserved.

[Matched pairs](pairs.json) retain identical fixture, viewport and actions for each comparison. The source patches are with the [coffee revision](../../../studies/current-input/new-product/refinement-2/) and [queue revision](../../../studies/current-input/existing-product/refinement-2/).

These are feedback-informed implementation results. The independent review 11 scores remain frozen on refinement 1.

## The reviewer's own coffee records

[Exact imported-content replay](coffee-content-check.json) uses the independent reviewer's real exported fictional data. Both own cups survive removing examples and reloading with their original recipes and tasting notes. The 320 px title previously ended in a single-character line; balanced wrapping removes that orphan. Repeated heading/footer totals are gone; the All filter retains its meaningful count.

A separate title-wrapper/strict-line-break experiment produced the same rendered line grouping in [its retained observation](coffee-content-final.json), so that extra markup and rule were removed. The simpler tested balancing rule is the shipped choice. Twelve matched pairs are listed in pairs.json.
