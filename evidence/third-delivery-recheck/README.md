# Scope brand and pricing recheck

**Resolved on the [live product](https://susuky.github.io/productive-ui/apps/scope/).** The [original finding](../confirmation-delivery-review/published-install.json) was an incomplete Axe check on the generic brand container. The [current markup](../../docs/apps/scope/index.html) keeps Scope as visible text beside the decorative icon. In both fresh browsers Scope appeared in the title and once in the header accessibility tree. The container had no aria-label.

[Independent observations](scope.json) · 12 December 2026, 19:09 Taipei · Chrome 152.0.7977.82 via Playwright 1.65.2 · Axe 4.14.1 · English · fresh touch-enabled desktop and emulated phone contexts.

| Viewport | Tab presses to visible checkbox focus | Tappable label at 100% → 200% text | Axe violations / incomplete with option on, then off |
| --- | ---: | --- | --- |
| 1440 × 900 | 8 | 415 × 70 → 415 × 160 px | 0 / 0, then 0 / 0 |
| 320 × 480 | 8 | 250 × 63 → 250 × 192 px | 0 / 0, then 0 / 0 |

At each size the USD 2,100 and 2,400 items totaled USD 4,500. Space selected “Seasonal landing page Optional 450.00” for USD 4,950. A second press restored USD 4,500. Tapping the item text selected it. Tapping it again with body text doubled to 28 px removed it. Page width stayed within the viewport. All four Axe runs passed aria-prohibited-attr.

The rendered audit helper flagged the checkbox alone at 20 × 20 px and as narrow as 8.78 px at doubled text on the short phone. The adjacent label accepted touch throughout. The [earlier delivery review](../confirmation-delivery-review/README.md) retains the other product and study results.
