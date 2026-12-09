# Soundings visual cold 377 — inspection log

Task: `2ff69822d0434a31b0b9ec8e4a8a47c2`  
Project: `/home/nvidia/ping/productive-ui`  
Review method: criteria written before viewing; six batches of two direct `view_image` calls; all twelve native images displayed and visually inspected. No screenshot montage or product rerun. Pixel positions below are visual estimates.

Criteria written successfully first: `docs/reviews/v08/soundings-visual-cold-377/criteria.md`.

All image paths below are relative to `evidence/v08/skill-refinement-374/screens/`.

| Order | Screenshot | Direct visual observation |
| --- | --- | --- |
| 1 | instrument-1440-read.png | Deep navy three-staff comparison panel; selected 06:10 clearly marked; .8/3.4/1.1 values legible; white note card has strong separation; paragraph text starts around y354. |
| 2 | folio-1440-read.png | Yellow selected observation in horizontal strip; oversized .8 with staff ticks left of broad note column; stronger editorial composition; note begins around y419. |
| 3 | instrument-1440-edit.png | Navy comparison remains full weight; edit field approx. y313–733, pale blue fill, orange focus perimeter plus blue inside edge; Read/Save visible below. |
| 4 | folio-1440-edit.png | Wide white edit field approx. y378–798; large .8 remains left; orange border follows accent; Save visible near lower viewport edge. |
| 5 | instrument-390-read.png | Single-note flow; one-row header and single-line title; blue .8; readable bilingual paragraphs with generous paragraph breaks; Download visually prominent. |
| 6 | folio-390-read.png | Nearly identical content space to Instrument; ticks beside .8 preserve domain identity; orange Download is strongest control; no narrow text collisions. |
| 7 | instrument-390-edit.png | Approx. 430px editor height; Read/Save fully visible; approx. 100px unused area beneath actions; blue/orange focus styling catches attention. |
| 8 | folio-390-edit.png | Approx. 430px editor height and similar lower unused area; ticks still visible; large record heading occupies height above writing field. |
| 9 | instrument-320-read.png | Top bar wraps to two rows; Low water stays single line; note starts around y315; readable width, more lines per paragraph. |
| 10 | folio-320-read.png | Low water wraps to two lines because number/ticks consume width; note starts around y351, about 36px lower than Instrument; text itself remains readable. |
| 11 | instrument-320-edit.png | Two-row top bar; editor ends around y709; Save/Read top edges only at screenshot bottom; separate page/editor scrollbars visible. |
| 12 | folio-320-edit.png | Two-line title extends header; editor begins around y315 and continues beyond bottom; Save wholly outside first captured viewport; weakest state. |

The first eight image calls returned succeeded directly. The two 320px read calls returned queued; the same job IDs (`9a6e144ed08c4a8ebaaa9060ff851a05`, `11f2f5e09ca645689bef4ef858766849`) were observed using `job_get` and both returned succeeded with native image content. They were not rerun. Final two image calls returned succeeded directly.

Final choice: Folio 7.6/10; Instrument 7.4/10. Main work: tighten 320px title/value group, use remaining viewport for editor with visible existing Save row, move Download into existing overflow in note mode.

Review writes confined to `docs/reviews/v08/soundings-visual-cold-377/` and `evidence/v08/soundings-visual-cold-377/`. No product file edits. No exec/browser/server process was created for this task. No process from another task was controlled. No Git operation, new hash/checksum/fingerprint, or file-integrity mechanism was added.
