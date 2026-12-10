# Atlas 500 — matched draft-menu check

## Native entry

Use frozen 499 and candidate 500 in separate new empty accounts. Import the same original `441-original-active.atlas` workspace through the native UI, then perform the recorded December 5 → December 19 reschedule.

Open **#/plans**, then activate **Resume draft Saturday — west room equipment plan**. Compare the complete 2,264-character original note and all 118 native control values. Open the first exercise's **Rest, equipment and more** group and its **Technique and prescription settings** disclosure.

Repeat at **390 × 844** and **320 × 568**. Scroll until the next exercise heading overlaps the footer draft popup, then open the existing draft more control. Match the header and Discard draft rectangles between sources.

## Exact selectors

| Surface | Selector |
| --- | --- |
| Native scrolling body | `.plan-form-scroll` |
| Sticky exercise header | `.plan-form .plan-target-card > header` |
| First disclosure | `.plan-target-options` |
| Rare-field disclosure | `.plan-target-more` |
| Draft menu trigger | `.plan-draft-actions > summary` |
| Draft menu popup | `.plan-draft-actions > div` |
| Menu action | The popup's **Discard draft** button |
| Existing input | The popup's **Default rest seconds** input |

## Completed comparison

Read computed stacking levels and call `document.elementFromPoint` at a point shared by the action and heading. At 390 × 844, use (156, 745.1015625); at 320 × 568, use (156, 469).

Baseline 499 has header 3 / popup 2 and hits H3. Candidate 500 has header 1 / popup 2 and hits the Discard draft BUTTON. The popup input accepts native focus. Both widths have zero horizontal overflow, and all original control values remain unchanged.

[03-matched-menu-layer.json](../../../../evidence/v08/atlas-layer-500/03-matched-menu-layer.json) records the complete aggregate result. [MATCHED-PAIRS.json](MATCHED-PAIRS.json) identifies the four application frames. Full original control values remain private.
