# Independent review of discovery and settlement

[First verdict](first-verdict.md) records the initial observations before code inspection or the baseline replay. The candidate was the working tree presented for review on 16 December 2026 in Taiwan. These files preserve that first pass, including failures. Later edits to the product may change the result.

## Two findings to resolve

1. In The Work, search for [手機分帳工具](work-zh-empty.jpg) with all filters cleared. Shortening the phrase to 分帳 finds Fairshare. The [observed queries](searches.txt) include the same failure with 分帳工具, 背單字工具 and mobile bill splitter. The search required every segmented term to occur in the card text or metadata.
2. Open [the downloaded receipt](receipt.json) in a new Fairshare session, use 200% text and tap Settle. At 320 × 480 the amount NT$30.16 breaks between digits [before](tiny-total-before.jpg) and [after](tiny-total-after.jpg) Copy. At 390 × 640 the [last digit wraps](mobile-total-after.jpg) as the button changes to Copied. The [individual transfer amounts](tiny-lines.jpg) remained whole. Keep the amount on one line and allow the button to wrap in the same component.

## Matched comparison

I replayed [the original revision](https://github.com/susuky/productive-ui/tree/a3afca9e65c8eda0488deda2aeec96130f10bf1b/docs) by serving its individual Git files to an isolated Chromium context with service workers blocked. I observed both layouts at 1440 × 900, 390 × 640 and 320 × 480. Measurements below use each first card link’s top and bottom viewport coordinates in CSS pixels before scrolling.

| Viewport | Original | Reviewed candidate |
| --- | --- | --- |
| 1440 × 900 | 292–604 | 292–604 |
| 390 × 640 | 244–529 | 194–479 |
| 320 × 480 | [244–481](old-work-320.jpg) | [194–392](work-tiny.jpg), Files visible at 398–442 |

The [original searches](old-searches.txt) also missed 手機分帳工具, 分帳工具 and mobile bill splitter. Both found 分帳 and split bill. The candidate newly matched 背單字 and 編輯字幕 and kept the active filters when returning from an app.

I opened the same bill in the original using the bill object without payments. [Original totals](old-totals.jpg) and [candidate settlement](tiny-settle.jpg) preserve all four final shares. The original ended at each person’s share. The candidate calculated the transfers after restaurant payments.

## Outputs from the browser

The [itemized CSV](receipt.csv) and [editable JSON](receipt.json) are the actual downloads with shorter filenames. The [two-payer message](mixed-message.txt), [paste after transfer](import-message.txt) and [one-payer message](solo-message.txt) came from Ctrl+V in a separate browser page. The two-payer paste matched before and after transfer. The JSON contains only invented meal data.
