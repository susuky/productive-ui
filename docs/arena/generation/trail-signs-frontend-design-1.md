# Heron Marsh walk

The desktop preview follows one continuous walk from T01 through T04, a single column on phones and a two-by-two sheet on paper. A hand-drawn marsh panorama and directional station markers distinguish the walk. Each sign keeps the actual encoded text visible for checking. The sign editor works on a draft, then replaces only that station in browser storage and on screen. The single-code experiment retains its own controls, preview, statistics and downloads.

## Files

Serve candidate/upstream/ as the static root and open index.html. The original Project Nayuki notice and credit remain. I changed index.html, added marsh.css, marsh.svg and marsh.js, and scoped the original generator controls and improved input feedback in qrcodegen-input-demo.ts and its corresponding JavaScript. The original encoding library, source notices, signs.json and readme remain in place. No build step is needed.

## Observed checks

I used a temporary loopback HTTP server and installed Chrome with Playwright. I closed the server and browser after each check. Local scripts check.cjs, scan.py and verify.sh, screenshots, trial downloads and print proofs live outside the candidate.

- Chrome showed no horizontal overflow at 1440 × 900, 390 × 640 and 320 × 480. The phone layout scrolls vertically. I reviewed screenshots, moved the phone buttons clear of the heron and adjusted title placement.
- Keyboard entry opened the sign dialog and focused its caption. Blank and whitespace-only edits showed errors. Cancel and Escape retained the saved sign. Reload preserved an edited caption and multiline note with trailing spaces. Only T02's code changed during that edit. I also exercised touch editing and the single-code view in a separate 390-pixel-wide mobile context.
- I changed text, ECC, boost, versions, mask, border, scale and colors. Version 5, mask 4 and level H were reported as selected. The 329-pixel canvas, 47-unit SVG viewBox and both SVG colors matched the settings. PNG and SVG downloads succeeded. An undersized maximum version showed a correction message. Restoring it re-enabled output. The signs were unchanged on return.
- Offline Chrome opened both downloaded HTML files with their original four saved images. Chrome PDF output for each was a single A4 page. I reviewed the edited proof and reduced the sheet width to keep both outer borders comfortably inside the page.
- Installed ZBar initially guessed a regional character set for the French note. I added UTF-8 ECI for non-ASCII sign text. On the final run ZBar decoded all four signs in each of three viewport screenshots and each of two 144 dpi print proofs. The 20 decoded strings matched the expected values, including accents, punctuation, line breaks and the test edit's trailing spaces.

## Scope

The observed output covers Chrome, simulated touch and digital print proofs. The sheet is sized for sign captions. Very long captions can reduce the space available to the code. Storage is local to the browser and origin. No physical printer or handheld scanner was used.

## Timing

2026-12-12T11:57:16.415Z to 2026-12-12T12:06:40.688Z (564.273 seconds). Elapsed UTC wall time on the WebCodex ll1 runner from immediately before reading the task and guide through implementation, checks, waits and report. Soft target 600 seconds. Overrun 0 seconds. Coordinator staged task, installed guide and metadata before timing and sent an infrastructure-only process availability note during the run. No other builder, design or implementation assistance. None. Coordinator's process-slot notice did not interrupt this run. Host generation metrics were unavailable.
