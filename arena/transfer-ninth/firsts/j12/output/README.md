# ASCIIFlow web client

Run `node output/asciiflow-build.mjs` from the run directory. The build uses the supplied offline esbuild, dependencies and unmodified font files in `input/inputs`. It writes the complete application to `site`. Serve that directory as static HTTP, including under a nested URL path.

The editable upstream tree is `output/asciiflow-upstream`. The component in `client/svg_export.tsx` renders and serializes the same SVG. It embeds Source Code Pro Regular and its SIL Open Font License. Every row is a selectable SVG text element, including blank lines and spaces from the shared text exporter. SVG uses a fixed white background and dark ink. The document name supplies the filename with asciiflow.svg for the unnamed canvas. The editor's committed layer supplies the content as in the original text workflow. Press Enter to commit typed text.

## Checks

Use `node output/check.mjs repeat` for the usual flows, then `node output/edge.mjs repeat-large` for wrapper, selection, layout and touch checks. Each runs against a loopback-only temporary web server and closes its Chromium instance and server on exit. The tests run in sequence because they use a common temporary download. The original runs used `final` and `large` for their filenames.

- `final.log` and `large.log` contain the final checks at 1440×900, 390×640 and 320×480. The corresponding PNGs show the white document in light and dark editors. The downloaded files from the first configuration are retained as `final-*.svg`.
- `before.log` and `baseline.log` cover the original product. Two 4500 ms mobile timeouts followed taps after a canvas drag. A desktop assertion initially expected an edit to change the text length even when it stayed inside the drawing bounds. The corrected check compares content.
- `first.log` shows the browser favicon check failure. The standalone document test now records all HTTP resource entries and exempts Chromium's request for the local favicon. Off-origin requests are blocked. `second-run.log` documents repeated first-tap loss after touch drags. The final tests use a single tap per action.
- `edges.log` shows the original filename mismatch (encoded ampersand) and low contrast on dark labels. The later checks show the fixes. Original failure images were retained under issue-* and the early small-screen screenshots.
- Two setup command errors occurred during development. An early log read preceded the file's creation, and a build invocation used the run directory instead of output for its script path. Both were corrected before the product tests.
