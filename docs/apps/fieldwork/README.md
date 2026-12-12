# Loomlet

> I weave bracelets on a bead loom. I want to sketch a repeat, see how many beads I need in each color, and keep my place row by row even if my phone goes to sleep.

[Open Loomlet](https://susuky.github.io/productive-ui/apps/fieldwork/) and let the first load finish before going offline. For a local copy, download this folder and open [index.html](./index.html).

For a quick start, choose **Patterns → Weave a two-color check → Open pattern** or import the [starter JSON](starter.loomlet.json). Choose **Weave** and finish the first row. You should have 4 Porcelain and 5 Juniper beads left to string.

**Design.** Choose **New** for a blank repeat. Every slot starts in color A and counts as one bead. Pick a color and tap a bead, or drag with a mouse. With the chart focused, use the arrow keys to move, A–F to pick a color and Space to paint. **Symbols** shows the letters. Edit a swatch to change all its beads. Tap the pattern name to resize it.

**Weave.** Read each numbered row from top to bottom on a wide chart and left to right on a phone. **Weave** shows the stringing order left to right. Mark each finished row or go back one. The counter follows the first unfinished row across repeats. Design shows full quantities and Weave shows what remains.

**Find a row.** In Weave, tap the full bracelet or drag its outline. For an exact position enter the next unfinished row and choose **Go**. With the bracelet focused, use arrows for one row, Page Up or Page Down for ten, and Home or End for the first or last row. **Undo jump** returns to the previous position until you take another step.

In Desert bloom, set the next row to 54 and then 34. The sequence is E A A A F B F A A A E with 627 beads left. **Undo jump** brings back row 54 and 407 beads.

Patterns hold 1–15 beads across, 1–32 rows per repeat, 1–40 repeats and six colors. Counts exclude spare beads. The browser saves each pattern, its place and up to 30 design changes locally. Tabs in the same browser profile share progress. Conflicting edits create a separate copy in **Patterns**. Clearing site data removes saved patterns.

**Export** downloads the current pattern and progress as JSON or prints the chart. To continue elsewhere, choose **Patterns → Import**. Each import adds a separate copy. The JSON includes the last row jump so you can undo it after transfer. Design edit history stays on the original device.

[Transfer and recovery tests](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fieldwork) · [MIT license](../../../LICENSE) · [Manrope license](Manrope-OFL.txt) · [Newsreader license](Newsreader-OFL.txt)
