# Showcase v0.8 — observed benchmark

The final matched run passed. Thirty observations cover five products at 1440 × 900, 390 × 844 and 320 × 568. Fifteen current-interface audits reported zero findings; browser errors were empty. Each before/after pair uses the same viewport and fixture data. The preserved baseline is in baseline-source; raw measurements and exact journey results are in benchmark.json.

## Measured changes

| Surface | Before | Current | Interpretation |
| --- | --- | --- | --- |
| Home, desktop product artwork visible area | 315,034 px² | 420,506 px² | The product is the first-frame focal object. |
| Home, 320 × 568 comparison link | Below the fold, bottom 758 px | Fully visible, bottom 537 px | The install command, Copy action and measured comparison fit together. |
| Afterimage, desktop leading poster area | 111,706 px² | 221,150 px² | A feature film establishes the programme hierarchy. |
| Afterimage, desktop complete Add actions | 3 | 4 | Larger feature art coexists with a usable programme. |
| Stillwork, desktop reading width | 901 px | 1,013 px | The narrower navigation rail returns width to the message. |
| Stillwork, desktop complete inbox rows | 8 | 8 | The v0.7 after-state already showed eight rows; this iteration preserves it. |
| Queue, desktop queue height | 693 px | 752 px | The persistent status navigation buys vertical workspace. |
| Queue, desktop queue width | 990 px | 846 px | The status navigation uses horizontal space; all eight rows remain visible. |

The original Stillwork before/after demonstration is the separate four-to-eight-row comparison. No additional row-count improvement is attributed to this v0.8 restyling. The 320 px homepage allocates less area to artwork to keep readable controls and installation evidence in the first frame.

## Actual journeys

All three Margin hero covers were clicked through their visible controls at all three viewports, and each opened the matching book. The homepage's three product selectors loaded the correct image and destination, and Copy wrote the exact installation command at 320 × 568. Stillwork completed reply/send/reload, document edit/save/reload/preview, and a seven-day CSV download at desktop and short-phone sizes. The CSV retained the real missing observation.

The existing Margin, Afterimage and Queue journey suites also completed successfully; their raw reports are in margin-journeys, festival-journeys and queue-journeys. These cover saved state, recovery, keyboard use and the workflows described in notes.md. The final Margin mobile-cover change was followed by the final matched run and all three viewport click checks.

## Composition and visual evidence

Five route-a-desktop images record structurally different alternatives, with reproducible CSS in compositions. Chosen layouts, actual revision findings and tradeoffs are documented in notes.md. Fifteen before screenshots and fifteen final after screenshots use matching viewport names: desktop, phone, short.

No rendered external competitor page was inspected in this implementation pass. External visual calibration is unobserved and is reserved for the independent review. No self-assigned aesthetic score is presented.
