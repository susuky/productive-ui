# Typography audit addendum

Date: 2026-12-05. Reviewer: ordinary-cold-21.

The original type helper measured all DOM elements, including HTML, before applying explicit per-element 2x font sizes and numeric line heights. For a normal baseline line-height, it measured a hidden span with the same font using the difference between one and two lines.

The original after-measurement parsed computed line-height directly. Chromium's native SELECT controls retain computed line-height normal even when an explicit pixel line-height is declared. This created 37 null after-line values among 7,649 records in 30 font audit files. The matrix nonDouble filter compared NaN numerically and did not flag those records; its empty array is not a complete line-height result.

All 7,649 font-size ratios are exactly 2. The other 7,612 records have numeric line-height ratios of 2. The appended measurement reuses the numeric one-/two-line probe for after-values too, without recording element text. Actual native control metrics are:

| Control group | Before font | After font | Before line | Declared after line | Measured after line |
|---|---:|---:|---:|---:|---:|
| A list selects; P course filter | 13px | 26px | 19px | 38px | 37px |
| A form selects | 15px | 30px | 21px | 42px | 44px |

The font is exactly doubled. Native line metrics are 1.947x or 2.095x. No native control was restyled into a custom widget to force a numerical result. The saved screenshots retain the actual browser rendering.

Appended evidence:

- evidence/v08/ordinary-cold-21/A2-native-select-font-addendum.json
- evidence/v08/ordinary-cold-21/P2-native-select-font-addendum.json
- Corresponding JPG screenshots.
- evidence/v08/ordinary-cold-21/font-evidence-overview.json

The first helper captured brief innerText values for every element, including non-rendered HEAD nodes. The mechanical capture is preserved in the raw files. No application source was opened or used for evaluation. The appended helper omits text entirely.

This correction changes the precision of the measurement statement, not the product scores or observed layout findings.
