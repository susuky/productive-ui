# Capture geometry precision · 357

Two independent reviewers encountered a portable capture marked partial because SVG geometry differed by a fraction of a thousandth of a CSS pixel. This revision compares geometry at an explicit **0.001 CSS px precision** while retaining every raw coordinate. Text, native values, focus, selection, scroll and modal state continue to use exact comparisons.

## Complete source

- [Complete candidate](after/SKILL.md): all 60 files from [352](../skill-evolution-352/after/SKILL.md), with three changed files.
- [Source change](source.diff) and [change record](change-record.json).
- Changed files: `scripts/capture-design.mjs`, `references/stitch-workflow.md`, `references/screen-outputs.md`.
- Shipping integration and independent adoption review are recorded separately from this candidate.

## Original 353 replay

The original captured HTML and its embedded sampled state were replayed offline, without modifying either. The 352 comparator reported two geometric differences. The 357 comparator reported zero actionable differences and retained both original coordinate pairs under `geometryRoundingDifferences`.

| Field | Source CSS px | Output CSS px |
|---|---:|---:|
| `nodes.35.rect.width` | 12.194778442382812 | 12.194793701171875 |
| `nodes.43.rect.x` | 400.509033203125 | 400.5091552734375 |

[Complete values and comparison](../../../../evidence/v08/capture-precision-357/same-original353-before-after.json) · [Benchmark](../../../../evidence/v08/capture-precision-357/benchmark.json) · [Offline replay image](../../../../evidence/v08/capture-precision-357/original353-replayed-offline.png).

The meaningful failure cases remain failures: a two-pixel translation, one changed authored character, and lost element scroll. Their full output is in [negative controls](../../../../evidence/v08/capture-precision-357/negative-controls.json). The original portable file remained byte-for-byte unchanged.

## Independent 354 cold replay

Replaying the second reviewer's original HTML removed the two tiny SVG x differences from actionable failures, while retaining a real discrepancy: **textarea scroll 236 → 209**. Both the 352 and 357 comparators detect that scroll difference. This case remains open in 357 and is passed to the next implementation revision; the capture is not marked verified.

[Complete second comparison](../../../../evidence/v08/capture-precision-357/same-original354-before-after.json) · [Second benchmark](../../../../evidence/v08/capture-precision-357/second-case-benchmark.json) · [Cold replay image](../../../../evidence/v08/capture-precision-357/original354-replayed-offline.png).

## Reproduction

[First replay script](verify.mjs) and [second replay script](replay-second-case.mjs) use the retained original HTML plus its own embedded presentation state. For this diagnostic, the existing internal comparator is exposed through an in-memory module import; the source files themselves are unchanged. Both executions used an offline browser context. Each context was closed on completion. The full 352 reviewer reports and first captures retain their original scores and outcomes.
