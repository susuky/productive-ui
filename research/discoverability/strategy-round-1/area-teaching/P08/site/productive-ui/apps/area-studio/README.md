# Area Studio

[Open Area Studio](https://susuky.github.io/productive-ui/apps/area-studio/) · [Try a saved cut](sample.json) · [Question PDF](question.pdf) · [Answer PDF](solution.pdf) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/area-studio) · [MIT](../../../LICENSE)

> 做一個讓學生自己切開與拼回圖形、理解面積的互動教材，老師能列印題目和答案。

## Choose an area lesson

[Teacher materials](https://susuky.github.io/productive-ui/apps/area-studio/#lessons) · Suggested for grades 5–6 after rectangle area. Start with a prediction (2 minutes), build a rectangle (8 minutes), then ask partners to justify why all the original pieces cover it exactly once (5 minutes). Each grid opens the matching local notebook. Use **Reset** for a fresh attempt or **Undo** to recover the previous one.

| Lesson goal | Interactive grid | Student sheet | Worked solution |
| --- | --- | --- | --- |
| Distinguish perpendicular height from the sloping side | [Parallelogram](https://susuky.github.io/productive-ui/apps/area-studio/?shape=parallelogram) | [Question PDF](question.pdf) | [7 × 5 = 35](solution.pdf) |
| Show why halving the height works | [Triangle](https://susuky.github.io/productive-ui/apps/area-studio/?shape=triangle) | [Question PDF](triangle-question.pdf) | [8 × 3 = 24](triangle-solution.pdf) |
| Find the width halfway between two bases | [Trapezoid](https://susuky.github.io/productive-ui/apps/area-studio/?shape=trapezoid) | [Question PDF](trapezoid-question.pdf) | [6 × 4 = 24](trapezoid-solution.pdf) |

Curriculum connections include the cut-and-rearrange activity in [Taiwan S-5-2 (葉昱彤)](https://market.cloud.edu.tw/resources/web/1809032) and composing rectangles in [US grade 6 geometry, 6.G.A.1](https://www.thecorestandards.org/Math/Content/6/G/). Each activity asks students to explain an area formula on a unit grid.

## Make a rectangle

Pick a parallelogram, triangle or trapezoid. Drag across the figure or tap two grid points to cut. A cut needs to reach both edges. The dashed outline marks the rectangle to fill. Each square measures one square unit.

Drag a piece into place, tap **Turn 180°**, or choose its letter in **My pieces** and use the arrows. When an arrow move would overlap another piece, continue across it until the piece fits. Choose **Move** to cancel the pending displacement. **Undo** reverses one saved construction step.

Focus the board to cut with a keyboard. Arrow keys move the cursor and Enter marks each endpoint. Escape cancels. In Move mode arrows shift the selected piece. Ctrl or Command + Z undoes a step.

Enter an area and explain how the pieces support your answer. The notebook remembers each problem separately in this browser. **Files → Download project JSON** transfers the current shape, steps, answer and notes. **Open project JSON** replays those steps. Open the app once over HTTPS or localhost to work offline.

## For teachers

**Print** provides a clean question, a separate worked solution and a record of the student's own construction. Each answer uses the same cut, turn and movement operations as the interactive board. The teacher's version shows one way to solve the problem. Students can use any arrangement that puts all pieces inside the rectangle without overlap.

The three worksheets, example notebook and interface source use the repository's MIT license. [Manrope](https://susuky.github.io/productive-ui/assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.
