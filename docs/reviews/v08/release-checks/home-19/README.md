# HOME19 — enlarged text and real working state

Frozen candidate: 2026-12-05T08:43:40.813362+00:00

This repair follows HOME18. Its original verdict is unchanged. HOME19 assigns no score.

## Changes and completed work

| Surface | Repair | Actual result |
| --- | --- | --- |
| Margin | Reading-list title, count and Review action wrap as a group. | Two owned books survive remove, Undo and reload. |
| Festival | The wordmark reflows as whole words; date and venue use available space. | Two selected films and their overlap survive removal, Undo and reload. |
| Stillwork | Editor actions wrap inside the header; Markdown headings, paragraphs and lists parse without requiring blank separators. | Long note, save, reload, preview and outline jump retain the exact prose. |
| Release Queue | Shared intrinsic columns separate IDs, names, status and owners. | REL-107 retains Mina through archive, Undo, reload and CSV export; detail operates at 1024 px. |
| MEND | Shared intrinsic columns separate time, long titles and volunteers; initials circles grow with their text. | Long title and two-paragraph note survive edit, save, Undo and reload; HTML and CSV retain the note. |
| Home | Atlas and Kanso entries identify before-and-after studies at the existing entry. | No extra action row. |

All five products' stored data is exactly equal immediately before and after the layout update. Later intended edits and Undo are recorded separately.

## Matched visual evidence

Pairs use the same private session, authored data, viewport and text-enlargement method. Original files were served only inside private browser routes; the shared site was never reverted. Every body element's font size and numeric line height was snapshotted before any changes, then doubled in absolute pixels. Layout dimensions remained unscaled.

- Margin · 1440 × 900: [before](../../../../../evidence/v08/home-repairs-19/margin-matched-before.png) / [after](../../../../../evidence/v08/home-repairs-19/margin-matched-after.png)
- Festival · 390 × 480: [before](../../../../../evidence/v08/home-repairs-19/festival-matched-before.png) / [after](../../../../../evidence/v08/home-repairs-19/festival-matched-after.png)
- Stillwork · 390 × 480 active editor: [before](../../../../../evidence/v08/home-repairs-19/stillwork-matched-before.png) / [after](../../../../../evidence/v08/home-repairs-19/stillwork-matched-after.png)
- Queue · 1440 × 900: [before](../../../../../evidence/v08/home-repairs-19/queue-matched-before.png) / [after](../../../../../evidence/v08/home-repairs-19/queue-matched-after.png)
- Mend · 1440 × 900: [before](../../../../../evidence/v08/home-repairs-19/mend-matched-before.png) / [after](../../../../../evidence/v08/home-repairs-19/mend-matched-after.png)


All five final matched captures have zero horizontal document overflow, accompanied by the actual operations above. The active Stillwork pair records New/Save moving from beyond the 390 px viewport to fully visible controls.

The existing desktop inbox measurement stays **4 → 8 fully visible rows**, with primary text **14 → 15 px** and workspace visible height **616.61 → 840 px**.

## Verification and provenance

An isolated snapshot passed repository checks, syntax checks, the complete existing npm test suite and the audit CLI suite. The actual text-scale 2 invocation at 390 × 480 exited 0. Full-suite results precede the final proportional initials-circle change; its actual final appearance and geometry are captured in the matched MEND pair. Release CI verifies the final committed source.

[source.patch](source.patch) contains this repair. Original/final source copies are retained as text. [verification.json](verification.json) records operation results, data equality, geometry and browser errors.

Raw probes retain the initial cached stylesheet capture, corrected stylesheet references, a hidden-element locator error and the initial subgrid containment error before its fix. They remain alongside the final evidence.
