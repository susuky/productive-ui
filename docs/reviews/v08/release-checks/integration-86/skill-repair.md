# Executed repairs from independent review 87

The independent review found two reproducible gaps in the packaged tools. The original [review and adoption decision](../../atlas-cold-87/phase2-skill-and-competitors.md) remain unchanged.

## Search by the user's work

The compact direction catalog now includes common English and Traditional Chinese business terms. The existing ranking and filtering algorithm is unchanged; results still explain matched and unmatched terms.

| Exact query, `--kind style --density compact --limit 3` | Reviewed package | Revised package |
| --- | --- | --- |
| `fitness records` | Empty results | Ink lab |
| `dashboard` | Empty results | Ink lab, Night observatory |
| `technical` | Carbon workshop, Ink lab | Carbon workshop, Ink lab |
| `訓練紀錄` | Not recorded in the original review | Ink lab |
| `儀表板` | Not recorded in the original review | Ink lab, Night observatory |
| `nonexistent-ocean-taxonomy` | Not recorded in the original review | Empty results |

[Original fitness query](../../../../../evidence/v08/atlas-cold-87/phase2-cli/catalog-search.json) · [Original dashboard query](../../../../../evidence/v08/atlas-cold-87/phase2-cli/catalog-dashboard-search.json) · [Six exact revised CLI executions](../../../../../evidence/v08/release-checks/integration-86/skill-repair/catalog-after.json).

## Detect controls clipped inside their container

The audit reports partially visible controls cropped by `overflow: hidden` or `clip` ancestors. Findings identify the control, ancestor, rectangles and lost width/height. A genuinely scrollable inner panel keeps its scrolling semantics. Closed disclosure content is excluded.

The independent fixture verifies native select appearance, horizontal and vertical clipping, an inner scrollable panel, closed disclosure content, and the corrected native selection. The complete measurement suite passed **9/9**. [Raw test output](../../../../../evidence/v08/release-checks/integration-86/skill-repair/measurement-tests.log).

A focused replay uses the original and corrected Training Atlas distributions at 1440×960 with all text doubled and root held at 16px. The old native RPE control is reported with 34.91px clipped width. The corrected control has zero corresponding audit findings and `measureWorkspace` reports its complete rectangle within the clipping bounds. [Actual-product report](../../atlas-evolution-93/README.md#the-skill-now-detects-the-original-clipping).

The [source patch](skill-repair.patch) contains the catalog terms, rendered audit rule, regression fixture and the existing measurement guide update.
