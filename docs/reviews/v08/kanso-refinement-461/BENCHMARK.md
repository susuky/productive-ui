# Kanso 461 measured comparison

The six pairs use complete original note values, including their full titles and paragraphs. Both branches imported the same complete 38-note workspace. The final branch also contains a separate author-created note, excluded from the matched reading pairs. All 38 original note records remain exactly equal.

| State | Width | Reading width, px | Visible characters | Full title and body |
|---|---:|---:|---:|---|
| Reading | 1440 | 768 → 768 | 508 → 508 | Equal |
| Structured | 1440 | 768 → 768 | 504 → 504 | Equal |
| Reading | 390 | 323 → 347 | 304 → 331 | Equal |
| Structured | 390 | 323 → 347 | 262 → 287 | Equal |
| Reading | 320 | 257 → 281 | 135 → 153 | Equal |
| Structured | 320 | 257 → 281 | 120 → 137 | Equal |

Font size remains 17px. Every frame has zero document-level horizontal overflow. Visible characters count non-whitespace Unicode characters only when the complete character range is inside the viewport and its centre hit-tests to the editor. Navigation and toolbars therefore occlude the count. The earlier 02 measurement used an incorrect navigation selector and is retained as a first measurement, not used for this comparison.

The 320px writing controls occupy one 44px-high row. Native Insert → checklist → undo/redo → immediate typing, a reload before undo/redo, block move/delete/undo/redo, and native note Move were actually exercised. Chrome keyboard zoom measured 1440×900/DPR 1 → 720×450/DPR 2, with zero page overflow and keyboard focus returned to the Insert trigger.

Raw axe audits reported no violations in the six reading/writing states and the actual 200% state. The render audit retained two 17px painted-checkbox target observations. The associated original native labels are 32×32px; actual clicks 2px inside their corners, outside the painted inputs, toggled each checkbox and restored its original state. See 32-native-checkbox-hit-targets.json.

The exact source, original values, browser observations and six pairs are in SOURCE-MAP.json and evidence/v08/kanso-refinement-461/29-final-matched-pairs.json.
