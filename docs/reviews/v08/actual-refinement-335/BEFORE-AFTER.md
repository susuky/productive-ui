# Kanso 335 — before and after

All images below are original browser captures. No screenshot was recomposed or edited.

## Same complete document and normal viewport

The before/after pairs use the same imported 1521-character document and the same viewport before the new 335 editing work. Title geometry is exactly equal; the semantic changes add no visible text.

| Viewport | Before | After |
|---|---|---|
| 1440 × 900 | [Before](../../../../evidence/v08/actual-refinement-335/before-full-page-1440.png) | [After](../../../../evidence/v08/actual-refinement-335/after-full-page-light-1440.png) |
| 390 × 844 | [Before](../../../../evidence/v08/actual-refinement-335/before-full-page-390.png) | [After](../../../../evidence/v08/actual-refinement-335/after-full-page-light-390.png) |
| 320 × 568 | [Before](../../../../evidence/v08/actual-refinement-335/before-full-page-320.png) | [After](../../../../evidence/v08/actual-refinement-335/after-full-page-light-320.png) |

The dark-theme captures are after-full-page-dark-1440.png, after-full-page-dark-390.png and after-full-page-dark-320.png in the same evidence directory.

## Native Chrome 200% search at 160 CSS px

The query in these two captures is the same full document title.

| Before | After |
|---|---|
| [Focused query with zero-width input](../../../../evidence/v08/actual-refinement-335/native-zoom200-320-query-focused-zero-width.png) | [Visible 74px input and full result copy](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-return.png) |

The raw first failure is [native-zoom-first-search-failure.png](../../../../evidence/v08/actual-refinement-335/native-zoom-first-search-failure.png). Its corresponding observation JSON records the actual 0px input width and native focus. The repair preserves filter and close controls on the same header row.

## Affected-width follow-through

- [Native 200%, 390 physical / 195 CSS](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-return.png)
- [Native 200%, 1440 physical / 720 CSS](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-return.png)
- [Final normal 1440 main document](../../../../evidence/v08/actual-refinement-335/final-main-1440.png)
- [Final normal 390 main document](../../../../evidence/v08/actual-refinement-335/final-main-390.png)
- [Final normal 1440 search](../../../../evidence/v08/actual-refinement-335/final-search-1440.png)
- [Final normal 390 search](../../../../evidence/v08/actual-refinement-335/final-search-390.png)

The native-zoom metrics preserve requested physical size, actual PNG raster, CSS viewport, outer window and DPR separately. See metrics.json and fixed-native-zoom200-summary.json for the original values.
