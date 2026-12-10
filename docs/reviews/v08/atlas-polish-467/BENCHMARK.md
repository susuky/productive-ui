# Training Atlas 467 — measured refinement

The before source is frozen Training Atlas 463 B. The after source is the three-file 467 refinement. Both received the same complete native workspace through the ordinary restore UI.

## Plan library

| Viewport | Featured card height before → after | First session top before → after | Complete session rows above navigation |
|---|---:|---:|---:|
| 1440 × 900 | 291.59 → 291.59 px | 292.80 → 292.80 px | 4 → 4 |
| 390 × 844 | 532.34 → 483.94 px | 461.55 → 431.14 px | 4 → 4 |
| 320 × 568 | 671.44 → 567.94 px | 516.64 → 431.14 px | 0 → 1 |

The compact phone title is 24 px instead of 32 px. Body content, full program names, dates, all four session rows and the full pending-draft name remain present. The first short-phone row now fits above the fixed navigation. The navigation background is opaque.

Measurements use settled fonts, the same scroll origin and actual DOM rectangles. A session counts as visible only when its entire row ends above the navigation's top edge. Complete main text and session text compare equal in all nine Today, active-workout and Plans pairs. Each pair has zero horizontal overflow. See matched-comparisons.json and frame-source-association.json in the matching evidence directory.

## Completion and consistency

The existing saved-state control now shows Workout completed after the native Finish workout action. The same state survives reload at 1440, 390 and 320 px; the finish action is absent after actual completion. No additional UI row is introduced.

The native Track preset supplies the blue palette to ordinary settings, controls, hover states and sidebar selection. The shared Track heading uses the same display face. Native Appearance → Graphite → Apply → reload and then Track → Apply → reload retained the selected themes. Original custom-theme behavior stays in the same native owner.

## Operated checks

- Ordinary TypeScript check and Vite build: exit 0.
- Plans at 1440, 390 and 320 plus active Today at 320: no rendered-audit findings and no axe violations.
- Completed workout at all three widths: correct completion text and no rendered-audit findings.
- Root and direct text enlargement at 200% on 320 px Plans: complete, no findings.
- Actual headed Chrome zoom: 1440 × 900 / DPR 1 → 720 × 450 / DPR 2 → restored. More opened by keyboard; Escape returned focus to the visible trigger. No layout findings.
- The native import, editing, original media and empty-recipient continuation mechanisms are unchanged. Full independently operated 463 B transfer is recorded in review 465; this refinement replays the changed completion and display consequences.

The earlier 467 layout-only frames remain in frames-v1. The final matched frames are in frames. Completed-session and settings frames represent separate states and are not substituted into the matched active-session pairs.
