# Area Studio · Cut and rearrange shapes to find area

[Open the board](https://susuky.github.io/productive-ui/apps/area-studio/) · [Choose a lesson](https://susuky.github.io/productive-ui/apps/area-studio/#lessons) · [Saved cut](sample.json) · [Construction checks](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/area-studio) · [MIT](../../../LICENSE)

Area Studio by **susuky** is a free interactive geometry board for grades 5–6. Try it after students can find a rectangle’s area and before introducing polygon area formulas. Students choose their own cuts, fit every piece into a rectangle and explain why its area stays the same. The board runs in a browser without an account.

> 做一個讓學生自己切開與拼回圖形、理解面積的互動教材，老師能列印題目和答案。

## Choose a lesson

Share the board link in the first column. Each question is a blank one-page A4 worksheet. Each separate solution shows one construction and explains the result.

| Open a board | Ask the class | Student sheet | Teacher key |
| --- | --- | --- | --- |
| [Parallelogram](https://susuky.github.io/productive-ui/apps/area-studio/#parallelogram) | Which segment measures the perpendicular height? | [Question PDF](question.pdf) | [7 × 5 = 35](solution.pdf) |
| [Triangle](https://susuky.github.io/productive-ui/apps/area-studio/#triangle) | Why does the height halve when you turn the top piece? | [Question PDF](triangle-question.pdf) | [8 × 3 = 24](triangle-solution.pdf) |
| [Trapezoid](https://susuky.github.io/productive-ui/apps/area-studio/#trapezoid) | How do the two bases determine the new width? | [Question PDF](trapezoid-question.pdf) | [6 × 4 = 24](trapezoid-solution.pdf) |

**Try the first cut.** On a fresh parallelogram, tap (4, 2) then (4, 7). Look for A = 27.5 and B = 7.5. Drag B seven squares right. The rectangle covers five rows of seven squares. Enter **35** and select **Check**. Ask students to explain why the two pieces cover every square once.

**Start partway through.** Choose **Lessons → Teach the first cut → Open the saved cut**, or open [sample.json](sample.json) through **Files**. The example moves B one square left after the cut. Choose **Undo** once, then press the right arrow seven times. Keep going through the red overlap preview.

## Make a rectangle

Pick a parallelogram, triangle or trapezoid. Drag across the figure or tap two grid points to cut. A cut needs to reach both edges. The dashed outline marks the rectangle to fill. Each square measures one square unit.

Drag a piece into place, tap **Turn 180°**, or choose its letter in **My pieces** and use the arrows. When an arrow move would overlap another piece, continue across it until the piece fits. Choose **Move** to cancel the pending displacement. **Undo** reverses one saved construction step.

Focus the board to cut with a keyboard. Arrow keys move the cursor and Enter marks each endpoint. Escape cancels. In Move mode arrows shift the selected piece. Ctrl or Command + Z undoes a step.

Enter an area and explain how the pieces support your answer. The notebook remembers each problem separately in this browser. **Files → Download project JSON** transfers the current shape, steps, answer and notes. **Open project JSON** replays those steps. Open the app once over HTTPS or localhost to work offline.

## For teachers

**Print** provides a clean question, a separate worked solution and a record of the student's own construction. Each answer uses the same cut, turn and movement operations as the interactive board. The teacher's version shows one way to solve the problem. Students can use any arrangement that puts all pieces inside the rectangle without overlap.

The three worksheets, example notebook and interface source use the repository's MIT license. [Manrope](../../assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.

[Desktop view](preview.jpg) · [Phone view](phone.jpg) · [Small phone](short.jpg)
