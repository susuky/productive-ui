# ASCIIFlow with standalone SVG export

Open **export** and select **SVG**. The preview follows the current character set and wrap setting. Use **zoom** to inspect details, **fit** to see the entire drawing and **download SVG** to save it. Switch back to **text** for the same rows as plain text. The text tool commits typed changes with Enter.

## Build and serve

From this directory, run `node asciiflow-build.mjs` using Node 24 on Linux x64. It compiles the editable web client from `asciiflow-upstream/client` to `../site` with the bundled esbuild and dependencies. It also passes the supplied regular WOFF2 font and its license into the SVG component. Serve the result with `python3 -m http.server 8080 --bind 127.0.0.1 --directory ../site` and open http://127.0.0.1:8080/. Runtime assets use relative URLs.

The text and SVG views use the same configured drawing string in `export.tsx`. The download serializes the live SVG in `svg_export.tsx`. A white sheet and dark type stay the same across app themes. Grid spacing, wrapping, blank lines, indentation and leading or trailing spaces live in the SVG. The preview's zoom and scrolling stay in its outer container.

## Checks

Run these scripts from this directory with the installed Playwright and Chromium. Each starts a temporary loopback HTTP server under a nested path and closes its browser and server on exit.

- `node export-check.cjs repeat` exercises the supplied API example, clipboard, text and SVG previews, actual downloads, XML parsing and reopening the downloaded bytes as standalone documents.
- `node settings.cjs repeat-settings` compares the two character sets and all twelve wrapper states, checks mixed-character positioning and reloads the app.
- `node return-check.cjs repeat-edit` draws with touch and mouse, returns to edit, undoes and redoes, renames, tests dark mode and runs the desktop keyboard path.
- `node interaction.cjs` checks drag selection, clipboard and enlarged two-axis scrolling.

The original observations are recorded in `original.log` and `native-probe.log`. `return0.log` records first-pass issues. See `return1.log`, `settings1.log`, `final.log` and `interaction.log` for subsequent runs.

## Sources

ASCIIFlow by Lewis Hemens, MIT. The original license is preserved in `asciiflow-upstream/LICENSE` and `../site/LICENSE`. See `third-party.txt` for dependencies and `asciiflow-fonts/LICENSE.md` for Adobe Source Code Pro under the SIL Open Font License. Each SVG includes the font's license in its metadata.
