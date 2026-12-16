# Public replay: finding tools and settling a receipt

Observed 2026-12-16, Asia/Taipei. The raw observations retain UTC timestamps. These checks used the live [Work catalog](https://susuky.github.io/productive-ui/work/) and [Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/).

## Published result

[Revision 81163a6a86](https://github.com/susuky/productive-ui/commit/81163a6a862c8ed1dbde3067b43f839624fb8787) passed the [complete Check workflow](https://github.com/susuky/productive-ui/actions/runs/49626626356) and the [Pages publication](https://github.com/susuky/productive-ui/actions/runs/49633707311). Public browser replay then passed at 1440×900, 390×640 and 320×480.

The catalog was observed with 24 entries in this release. Eight ordinary queries that returned no entry before publication now find their intended tool: edit subtitles, make a client quote, 背單字, 桌球計分, 手機分帳工具, 聚餐分錢, 均攤 and AA制. The complete replay checked 25 positive queries and one unrelated query at each size, then exercised combined filters, reset, browser history, resize and opening Recall.

| Public phone layout | Before | After |
| --- | ---: | ---: |
| Controls height, 390×640 | 106 px | 56 px |
| First tool's complete card bottom, 390×640 | 579.02 px | 529.02 px |
| Controls height, 320×480 | 106 px | 56 px |
| First tool's complete card bottom, 320×480 | 549.73 px | 461.13 px |

The short phone now shows the first tool's preview, task and entry in its initial 480 px viewport. The desktop arrangement remains on one control row. These are layout and findability observations, separate from external search-engine rank or AI recommendation.

[Before catalog observations](catalog-before.json) · [After catalog observations](catalog-after.json) · [Short phone before](catalog-before-320.jpg) · [Short phone after](catalog-after-320.jpg)

## Continue a pre-publication receipt

Before publication, each browser downloaded the app's built-in **Sunday noodles** sample through its native backup action. Its $40.50 total and shares of $13.87, $12.88 and $13.75 were preserved. The working receipt had no payment-recording control. These are example data, not a person's transaction.

After publication, each browser imported its own pre-publication file. Jo paid $30.00. Entering Kai's payment as $10.49 left one cent unassigned and kept Apply disabled; assigning the remainder set it to $10.50. The resulting two transfers and the copied text agreed:

```text
Sunday noodles · USD $40.50
Ash pays Jo $12.88
Kai pays Jo $3.25
```

Both phone sizes retained the complete total under 200% text enlargement, once including the root and once holding it fixed. No horizontal overflow was observed. Each browser reloaded offline and kept the transfers. Native CSV retained the original shares. Native JSON retained the original bill with payments of 3000, 0 and 1050 integer cents. A fresh browser imported that downloaded JSON, cleared payment data and used Undo to restore both transfers.

| Viewport | Pre-publication native file | Post-publication native file | Native CSV |
| --- | --- | --- | --- |
| 1440×900 | [Original receipt](receipt-before-1440.json) | [Paid receipt](receipt-after-1440.json) | [Shares](receipt-after-1440.csv) |
| 390×640 | [Original receipt](receipt-before-390.json) | [Paid receipt](receipt-after-390.json) | [Shares](receipt-after-390.csv) |
| 320×480 | [Original receipt](receipt-before-320.json) | [Paid receipt](receipt-after-320.json) | [Shares](receipt-after-320.csv) |

[Before receipt observations](receipt-before-observations.json) · [After receipt observations](receipt-after-observations.json) · [Settled receipt](receipt-after-320.jpg) · [Root enlarged to 200%](receipt-after-320-root-200.jpg)

To repeat the handoff, import an original receipt through Fairshare's file menu, record the payments above, copy the transfers, export CSV and JSON, and import the new JSON in another browser. Keep the original line-item shares when checking both downloads.

## First attempt and replay

The first public catalog run exceeded its 30-second image-ready wait before reaching query checks. Its [original failure](catalog-first-image-wait.txt) is retained. A separate live inspection found loaded visible images and no failed requests at all three sizes. The unmodified catalog test then passed all three sizes. The first wait's cause was not established; no product or assertion was changed to make the replay pass.

The receipt replay passed on its first public run. It follows the earlier [independent review and repairs](../release-review/work-and-fairshare.md), which retain the keyboard focus, currency wrapping and search-vocabulary failures.
