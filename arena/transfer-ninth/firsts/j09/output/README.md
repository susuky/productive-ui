# ASCIIFlow with SVG export

From this directory, run `node asciiflow-build.mjs` to rebuild `../site/` offline. The supplied esbuild installation, font files, source tree and license information remain beside the recipe.

The editable exporter is in `asciiflow-upstream/client/export.tsx` and `svg_export.tsx`. The build embeds the supplied regular font and its license in the download. The preview uses the same SVG element that the download serializes. Its dimensions come from the formatted drawing, with a 16 px margin. Fit and 100% affect only the preview. The active light or dark theme sets the paper and text colors.

Use Export → preview SVG → download SVG. The character set and wrapping controls update both preview modes and the text clipboard. Each row of the SVG is an independent text node to preserve whitespace and line breaks on selection.

## Local checks

Each Node script launches its own loopback server on an ephemeral port, opens headless Chromium and closes both on exit. The scripts use the installed Playwright and Chromium specified for this environment.

- `node native.cjs` exercises the supplied unmodified site.
- `node check.cjs` exercises the sample, text controls and downloaded documents.
- `node exercise.cjs` runs keyboard and touch workflows, including a named dark drawing, all wrap choices, scrolling, saved work and text selection.
- `node edge.cjs` checks pending text, keyboard undo and a 154-column, 62-row drawing.
- `node selection.cjs` compares how Chromium copies SVG rows. This was used to choose separate text elements.

Append-only run logs retain preliminary failures. The final runs of the sample and keyboard/touch checks also have separate final-check.log and final-exercise.log files.
