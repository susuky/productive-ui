# Feedback refinement — Squoosh iteration 9

Continue the existing Squoosh implementation from frozen iteration 8. Repair the concrete findings in [review 12](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-12/final-review.md):

- Keep both complete download targets and result labels visible at 320 × 360 with actual 200% font size and numeric line height.
- Keep the selected codec glyphs readable in the compact native select.
- Keep Fit's visible label inside its control while retaining its existing feedback and keyboard behavior.
- Put common AVIF Quality before Lossless in the constrained form.
- Preserve real JPEG, WebP and AVIF output dimensions, deliberate pan/zoom and keyboard Fit.
- Publish matched before/after captures, actual downloads, source patches, build evidence and a readable report.

This work uses the earlier operated findings and subsequent visual feedback. Keep frozen iteration 8 and review 12 unchanged, including the original score. Use a separate candidate server until the repaired build is complete.
