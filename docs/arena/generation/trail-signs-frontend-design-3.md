# Heron Marsh trail signs

The static entry is candidate/upstream/index.html. Serve candidate/upstream/ as the static root.

## Design

The design starts with a blue heron wading in a marsh at sunrise. I drew the bird, sedge, cattails and reflections as a local SVG. Spruce, teal, blue-green mist, gold and white follow the landscape. Georgia and Noto Serif carry the names, with Trebuchet MS and Ubuntu for tools and field notes. Four narrow columns made the bilingual note harder to read, so I chose a two-by-two reading order with trail markers and moved each payload below its code on small screens. After reviewing the first screenshots I faded the left edge of the mobile illustration to clear the subtitle.

## Files

- candidate/upstream/index.html retains the Project Nayuki credit and license and the original generator control IDs.
- candidate/upstream/marsh.css and marsh.svg provide the layout, focus treatment and drawing.
- candidate/upstream/signs.js reads signs.json, uses the supplied QR library, stores edits per stop in localStorage and exports a script-free HTML sheet of inline SVGs.
- candidate/upstream/qrcodegen-input-demo.js scopes the original events to the single-code form and handles invalid settings and download names. The original TypeScript files remain upstream references. The served JavaScript runs directly.
- selfcheck.cjs, PNG screenshots, qr-code.png, qr-code.svg, heron-marsh-signs.html and sheet.pdf are local self-check materials outside candidate. The downloaded HTML and PDF show a test edit in a temporary browser profile.

## Checks

I used installed Playwright and Chrome on a temporary loopback HTTP server. The final run passed and closed the browser and server.

- At 1440 × 900, 390 × 640 and 320 × 480, the signs and generator matched the viewport width. I reviewed screenshots of the desktop and phone layouts and the small validation dialog.
- The initial captions, IDs and payloads matched signs.json. A clean-symbol byte-mode reader in the check rasterized each QR SVG at its displayed width, sampled the modules and decoded the payload. All four exact strings matched at each width, including the accented bilingual lines.
- Keyboard activation, blank-field errors, Cancel and Escape left saved signs unchanged. Saving an edited T04 with accents, markup-like text, non-Latin characters, spaces and a newline survived reload. The other three stayed identical.
- I changed the single-code text, error correction, boost, version limits, mask, border, scale and colors. I checked the canvas size, saw version 4, mask 3 and level Q in the statistics, saved both PNG and SVG downloads and returned to unchanged signs.
- I reopened the downloaded HTML on a separate offline page. The four captions and QR paths matched the edited preview. The clean-symbol reader recovered all four payloads. Chrome printed one page to PDF using the CSS A4 size. The final run recorded zero page errors.

These checks cover clean screen renderings and browser PDF output. Physical printing and camera scanning were outside the run. Unusually long captions can exceed the available sign area. The initial self-check used an incompatible module extension and assumed medium correction for the first URLs. I corrected the check to use CommonJS and account for Nayuki’s automatic boost to quartile.

## Timing

2026-12-12T12:38:08.758Z to 2026-12-12T12:47:45.776Z on the WebCodex ll1 UTC clock. Observed 577.018 seconds, including tool waits, test revisions and reporting. The 600-second soft budget overrun was 0.000 seconds. No interruptions. The coordinator staged the input, guide and metadata before the clock started. Generation usage was unavailable. First submission frozen at finish.
