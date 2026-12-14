# Area Studio construction check

[Worked example](sample.json) · [Printable question](question.pdf) · [Worked solution](solution.pdf) · [Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

## Lesson materials checked on 12 December 2026

The local preview used the same [Area Studio path](https://susuky.github.io/productive-ui/apps/area-studio/) as the planned release. In headless Chrome 152, open **Lessons**, select **Try it** for each row, and use the moves below. Each board reported the rectangle dimensions in the table. Entering one less than the area returned “Too small.” The correct area returned “Correct!” The check used a 1440 × 900 desktop and a 390 × 844 touch viewport. Reloading kept the note and construction for each shape.

| Worksheet | Student question | Teacher solution |
| --- | --- | --- |
| Parallelogram | [Blank sheet](question.pdf) | [One slide](solution.pdf) |
| Triangle | [Blank sheet](triangle-question.pdf) | [Half turn](triangle-solution.pdf) |
| Trapezoid | [Blank sheet](trapezoid-question.pdf) | [Two half turns](trapezoid-solution.pdf) |

The six links were downloaded in both viewports and on a 320 × 568 phone with scripts off. Each opened as one A4 page. The question has a blank answer line. The corresponding solution gives the rectangle calculation and explains area conservation. The triangle and trapezoid files came from this app’s **Print** actions rendered to A4 in Chrome. Once the service worker was ready, the desktop and touch sessions reloaded offline and retrieved all six PDFs.

## Construction method

The builder operated three constructions in headless Chromium. The dashed rectangle is the goal. The board clips each convex polygon along the student's segment, tests new positions for overlap and measures area from the resulting vertices. Every piece must fit inside the target.

| Starting shape | Cuts and movement | Rectangle | Original and final area |
| --- | --- | --- | ---: |
| Parallelogram | Cut (4, 2)–(4, 7). Move B seven units right. | 7 × 5 | 35 |
| Triangle | Cut (2, 5)–(6, 5). Turn B 180°, move four right and three down. | 8 × 3 | 24 |
| Trapezoid | Cut vertically from y = 4 to 6 at x = 3 and 9. Turn each corner 180°, slide two up and one inward. | 6 × 4 | 24 |

## Replay

Start with an uncut parallelogram. Draw the first cut in the table. The two areas are 27.5 and 7.5. Dragging B onto A reports an overlap and leaves the last construction intact. Move B one square left, write a note and reload offline. Undo returns B to its cut position. Moving B seven squares right fills the target. An answer of 34 receives a “Too small” response. An answer of 35 is accepted.

The same steps were checked with keyboard or simulated touch at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568. A separate browser context imported the downloaded JSON and undid the last move. Reset and undo restored the cut. A diagonal cut from (1, 7) to (11, 2) also preserved 35 square units.

A single instantaneous touch jump in the first replay suppressed Chromium's next click. An eight-position drag with a release pause produced the movement and the next tap at all three phone sizes. The keyboard can cross another piece one step at a time. A temporary red preview shows the overlap until the piece fits.

## Printed output and screens

The question and answer came from the app's separate print actions and Chromium's A4 print rendering. Each PDF is one page. The question contains the initial diagram and blank answer lines. The solution shows the cut and rearranged figures, dimensions and reasoning. The student copy includes the actual moves, answer and note.

Putting the grid before the written explanation kept the figure visible while cutting on the short phone. The coordinate labels follow the numbered-grid approach of [Geoboard](https://www.mathlearningcenter.org/apps/geoboard). The opening and cut states had no axe or rendered audit findings across the four viewports, and no document overflow under either 200% text enlargement mode. The workspace meter used #workspace, #pieces button and h2.

## Saved lessons and cancellation checks on 15 December 2026

Two independent tabs exposed a data-loss case: after one tab saved a triangle, saving a note on the parallelogram in the other tab replaced the triangle's moves, answer and explanation with an older copy. Saving now reads the other lessons before writing the notebook. Changing lessons and importing a project also use the latest saved destination.

The maintained [construction regression](https://github.com/susuky/productive-ui/blob/main/scripts/work-products/geom-test.mjs) opens two tabs on different lessons, interleaves their edits, reloads both, switches lessons, cancels and accepts a JSON replacement, and uses Reset and Undo. The construction, answer and note on the other lesson remain available. The full construction check passed at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568.

An independent review then found that **Escape** during a held drag left the drag active. Releasing the pointer still saved the move. The corrected check cuts the parallelogram at x = 4, drags B seven units right, presses Escape while still holding the pointer, then releases it. The piece returns to its original position and the saved step count stays at one. A subsequent normal drag completes the rectangle, saves the second step and survives reload.

A further independent pass found two related incomplete-gesture cases: Reset on an otherwise empty notebook retained its first cut point, and Enter during a held cut left a new endpoint after release. A successful arrow-key move also retained the held pointer preview. Reset now clears the pending gesture; completing a cut or move ends that gesture. The focused replay checks a fresh two-point cut after Reset, Enter followed by release, and an arrow-key commit followed by release and reload, with the displayed position matching the saved construction.

The independent review also exercised different lessons in separate tabs, offline continuation, JSON transfer, keyboard construction and short touch screens at 320 × 480 and 390 × 560. Calculations from the displayed vertices retained areas 35, 24 and 24 for the three lessons. The existing question, solution and student print paths retained their intended content.

From the repository root:

```sh
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/area-check node scripts/work-products/geom-test.mjs
WORK_PRODUCTS_OUTPUT_DIR=.artifacts/area-cancel-check node scripts/work-products/geom-test.mjs --cancel-drag
```

[Independent recovery reports and original outputs](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/pro-support-c) include the original failures, fixes, native files and exact review scope.
