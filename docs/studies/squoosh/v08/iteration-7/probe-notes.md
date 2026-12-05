# Iteration 7 probe record

## Initial tool-input failure

An early JavaScript template literal contained an unescaped TypeScript template expression and raised `ReferenceError: style is not defined` before the tool executed. The command was corrected. No source mutation occurred during that failed tool-input attempt.

## First composition prototype

The first focused-stack prototype omitted the named `bubble` and `download` CSS grid lines when combining the footer. This clipped the byte labels. The original script, measurements, and focused-stack screenshots remain in `first-prototype/`. The prototype was corrected to retain the named columns and both output sizes and downloads, then recaptured. The implementation uses the corrected structure.

## First complete replay

The first full replay completed all ten Resize/Quality comparisons, both real first-install notification comparisons, both short-screen WebP downloads, all twelve clean audit states, and manual zoom/pan preservation. It stopped on an immediate checkbox assertion after the desktop/phone transition. The complete script, raw report, build log, and screenshots remain in `first-replay/`.

The focused `aspect-probe.py` then showed a separate concrete state loss: unchecking Maintain aspect ratio worked, but crossing compact/normal phone layout boundaries restored it to checked. Its output is preserved in `aspect-probe-result.txt`. Moving an unkeyed Resize subtree remounted its local state. A stable `resize-controls` key was tried first. The second full replay still reproduced the state loss; its script, results, and logs remain in `second-replay/`. The final correction keeps Resize and its dimension group in fixed DOM positions and uses CSS ordering. The focused `aspect-preservation.py` probe verifies the unchecked preference survives both transitions; its successful output is retained.

The replay was also corrected to reopen the actual settings/Edit region after the desktop/phone roundtrip and assert keyboard focus before pressing Space. It now waits for the resulting checked state rather than inspecting it immediately after the key event. The final replay verifies that the unlocked preference and 960 × 600 entered dimensions survive both layout transitions and that the resulting downloaded image decodes at 960 × 600.

## Packaging correction

The first packaging pass tried to decode unchanged binary image assets as UTF-8 and stopped with UnicodeDecodeError. The final packaging pass compares file bytes first and decodes changed text sources for the patch. The product replay had already passed all 13 behavior checks and 12 audits.

The first source patch omitted the no-final-newline marker for the generated CSS declaration, joining its last line to the next file header. The original patch and dry-run result remain in `first-patch/`. The patch writer now preserves that standard marker; the final source patch passes `patch --dry-run` against the frozen baseline.

No review scores were changed.
