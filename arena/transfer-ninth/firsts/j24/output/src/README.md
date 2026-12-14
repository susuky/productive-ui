# ASCIIFlow with standalone SVG export

Run `node output/src/asciiflow-build.mjs` from this run's root to regenerate `site/` using Node 24 and the supplied Linux x64 dependencies. Serve `site/` over HTTP. Assets resolve relative to the page. The original files remain under `input/inputs/`.

The editable React and TypeScript source is in `output/src/asciiflow-upstream/client/`. The export panel in `export.tsx` supplies the same formatted text to the text preview, clipboard and SVG. The drawing includes an active text draft without saving it or creating a history entry. Each row of the artboard in `export_svg.tsx` is a selectable SVG text element with preserved spaces. Download clones the artboard and includes the font and license. The build script generates `client/export_font.ts` from the local font files.

The web client is based on Lewis Hemens' ASCIIFlow, MIT. See `asciiflow-upstream/LICENSE`, `third-party.txt` and the Adobe Source Code Pro SIL Open Font License at `asciiflow-fonts/LICENSE.md`. The local dependency sources and licenses accompany the build.
