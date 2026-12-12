# Test a whole palette in Contrast Ratio

Our team uses Contrast Ratio to check one color pair at a time. Before we ship Kestrel, I need to see how each text color reads on every surface and which pairs fail for normal text. Let me open any of the combinations in the existing calculator, try changes there without touching my palette and correct a shared color in the palette when I’m ready. Keep my corrections when I come back. I need to send the complete results to a teammate.

Start with the three text colors and three surfaces in `upstream/palette.json`. Show all nine pairings with their actual colors, names, ratios and a readable pass or fail decision. For normal text we require a contrast ratio of at least 4.5 to 1. Decide from the unrounded ratio. Let me change any palette color by entering a six-digit hex value, see every affected result update and recover from an incomplete or invalid value without losing a saved color. Keep the names and IDs.

Download JSON with the original project, text and surfaces fields, using the current saved colors. Add a `results` array of nine records. Each needs `textId`, `surfaceId`, a numeric `ratio` to at least four decimal places and a boolean `pass`. Include the whole palette whichever pair I’m looking at.

Work in the supplied open source app in `upstream/`. Keep its live two-color preview, text fields, color pickers, Swap, relative luminance, precise results, semi-transparent colors, numeric arrow keys and shareable pair URLs working. Keep the original credits and licenses. Choose how the new workflow fits the calculator. I use both keyboard and touch and need clear control names and visible focus. Make sure I can tap Swap on a short phone without the footer covering it.

Serve `upstream/index.html` from a static HTTP server with `upstream/` as the root. Keep everything local with no build step or external services. Support 1440 × 900, 390 × 640 and 320 × 480 without page-wide horizontal scrolling. See [SOURCE.md](SOURCE.md) for the supplied version.
