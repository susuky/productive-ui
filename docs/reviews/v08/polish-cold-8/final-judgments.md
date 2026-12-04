# Final judgments — cold reviewer 8

Review date: 2026-12-04.

## Choice

**Choose MEND A for the phone-based repair-café workflow.** I would use it regularly. A makes the available move visible immediately, gives conflict explanations more readable type, and turns the revealed handover note into a generous edit target. Both A and B retained the data and produced correct exports.

| Product and operated scope | Regular-use verdict | World-class verdict | Rubric score |
|---|---|---|---:|
| MEND A: the matched six-session operating task | Yes; preferred | Yes, for this bounded workflow | 90/100 |
| MEND B: same dataset and task | Yes; second choice | Not quite | 82/100 |
| Squoosh: desktop comparison, inspection, resize and export path | Yes | Yes for the operated desktop flow | Included in the combined scope below |
| Squoosh: complete requested desktop + phone viewport scope | Yes at ordinary phone height; short-height editing needs repair | No | 72/100 |

The first verdict is preserved verbatim in [first-verdict.md](first-verdict.md). The criterion-by-criterion findings and corrections are in [criterion-ledger.md](criterion-ledger.md).

## The consequential remaining issue

**Squoosh's expanded Resize panel is practically inaccessible at 390×400.**

After opening WebP settings with Resize enabled, the width and height inputs fall below the usable panel area. With the layout settled, Width begins at y402 and Height at y453 while the document is 400 pixels high. A normal attempt to scroll Width into view does not expose the form.

A subsequent keyboard check moves focus to Height at y354–385. The fixed output strip covers that focused input completely. The same strip's download artwork also intercepts a pointer attempt to click Edit. These observations are retained in:

- [s-short-active-settled.jpg](s-short-active-settled.jpg)
- [s-short-width-scrolled.jpg](s-short-width-scrolled.jpg)
- [s-short-keyboard-height.jpg](s-short-keyboard-height.jpg)

The direct design correction is to allocate the compact-height space to the active form: reduce the preview, collapse the inactive output summary, and let the settings body scroll while preserving a reachable download action. The already successful zoom/pan behavior should remain intact.

## Strengths that the failed compact-height state does not change

The actual Squoosh JPEG/WebP workflow completed and produced useful files. The deliberate 100% zoom and pan retained the exact rendered transform through format, quality, Resize and viewport changes, including return to desktop. The divider moved by pointer and keyboard. Fit changed the view when explicitly requested.

| Actual output | Dimensions | Bytes |
|---|---:|---:|
| [JPEG, quality 75](s-jpeg-q75-full.jpg) | 3872×2592 | 862,478 |
| [WebP, quality 60](s-webp-q60-full.webp) | 3872×2592 | 509,042 |
| [WebP, quality 60, resized](s-webp-q60-1280.webp) | 1280×857 | 96,392 |

Both MEND versions completed the entire task: moved Toasters to 11:30–12:45, added Marta, kept Elliot on Chairs to resolve the remaining overlap, edited the handover, reloaded, used Undo after reload, reapplied the note and exported. The resulting schedules contain zero overlaps and zero unstaffed sessions. Both exported HTML pages opened and read correctly on a phone viewport.

The later keyboard/touch inspection added positive evidence for MEND: Tab and Enter opened the editor, Escape returned focus to its trigger, an end-before-start value produced a focused inline error without saving, and touch-emulation taps opened/cancelled the persisted handover note.

## Review boundaries and provenance

The artifacts were presented as anonymous A and B. The preference was frozen before reading any version mapping, product source, implementation explanation, prior score or report. The reviewer never needed a mapping or product source for the final judgment.

Squoosh observations were frozen at 21:02:46 UTC, before the parent began a subsequent repair. No later implementation is incorporated into the score. The worker exited successfully at 21:05:01 UTC and closed its embedded MEND server and browser.

This report makes product-use judgments for the operated tasks. It does not add a whole-skill adoption judgment.

See [evidence.md](evidence.md) for the action sequence, instrumented environment, primary evidence and replay instructions.
