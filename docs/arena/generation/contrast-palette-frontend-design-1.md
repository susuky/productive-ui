# Kestrel palette

## Design pass

A print proof for nine working combinations. Use ink #171C38, iris #4734C6, ocean #035747, cherry #9D2441, pearl #F2F3FC and paper #FFFFFF. Ubuntu Sans for controls and figures, P052 for the type specimens. Left-align titles, center the printed samples, align figures consistently.

    Desktop                                 Phone
    Contrast Ratio            Download      Brand       Download
    Kestrel palette     | Calculator        Kestrel palette
    Text     Page ...   | Live specimen     Text     Page ...
    Body    [Aa   ...]  | Fields / Swap     Body    [Aa   ...]
    Muted   [Aa   ...]  | Ratio             Muted   [Aa   ...]
    Link    [Aa   ...]  | Precision         Link    [Aa   ...]
                                            Calculator / return

The initial idea used individual result cards. A continuous color strip for each surface keeps the background constant while comparing text colors and makes a shared correction easier to see. Keep contrast decisions readable on a separate neutral backing if the test surface gets dark. The selected sample is framed in iris. Reserve the largest type for the actual live specimen.

## Frozen candidate

Completed. The entry is candidate/upstream/index.html, with candidate/upstream as the static root. The only changes inside the candidate are index.html, style.css, contrast-ratio.js and the new palette.js, all under upstream. The supplied palette, Color implementation, Incrementable module, logo, credits and licenses are retained.

On initial load the calculator uses Body on Page. A shared URL opens the specified pair. Selecting a sample transfers both values to the calculator. Only the edit dialog saves shared changes, locally per origin. All nine results use the upstream contrast math with an unrounded comparison to 4.5. The exported Kestrel-contrast.json keeps the original fields and includes all nine numeric ratios and boolean decisions.

## Checks

The final Node run exited 0. Local Playwright drove headless Chrome 152.0.7977.82 with an ephemeral loopback server. The browser and server closed after every run. The first Chrome launch hit the Unix socket path length limit. Retrying via a shorter path to the same temporary directory fixed it. Chrome also flagged the supplied empty favicon URL. Restoring a dynamic pair favicon resolved this before the final checks.

- At 1440 × 900, 390 × 640 and 320 × 480, opened all nine pairs with mouse or touch, checked both calculator inputs and every decision, swapped, entered an incomplete hex, canceled, saved a valid correction and reloaded. Screenshots and measured viewport widths showed no horizontal page overflow.
- Both phones loaded a linked translucent pair, kept Swap in the viewport, expanded precision, swapped by touch, returned to the palette and downloaded all nine records with the saved edit.
- Desktop keyboard checks covered visible focus, Enter, Escape, typing, ArrowUp and Shift+ArrowDown. Functional colors, translucent ranges, luminance, picker synchronization, link restoration, isolated scratch edits, all six shared edits, duplicate color values and persistence passed.
- Downloaded JSON was compared against independent luminance calculations, original names and IDs, and saved edits. #6C7B67 on white produced 4.499999580906361 and Fail. This value rounds to 4.50 at two decimals.
- No known outstanding task defects. Native color-picker changes were tested via their input events. The operating system picker dialog and clipboard permissions were not exercised. URLs preserve pair values. If two saved entries have the same hex, a fresh link load matches the first such entry for its displayed name.

## Evidence

The sibling scripts are check.cjs and exercises.cjs. To rerun from this directory, create the temp subdirectory and run TMPDIR=/proc/$$/cwd/temp node check.cjs. Images at each of 1440, 390 and 320 use the width prefix followed by -palette.png, -calculator.png, -swapped.png or -invalid.png. Additional images are 390-precision.png, 320-precision.png, alpha.png, edited.png and keyboard-focus.png.

## Timing

2026-12-12T10:57:50.629Z to 2026-12-12T11:07:19.096Z on the WebCodex ll1 UTC clock, 568.467 seconds elapsed out of 600. Includes reading, design, implementation, checks, tool waits, launch retry and report writing. No interruptions. The coordinator staged the materials and metadata before the clock started. No implementation assistance. Host generation seconds, token counts and cost were unavailable and remain null in run.json.
