# Independent first-use review

I tested the working tree before opening product code, the authors’ results or their tests. Chromium 159.0.8154.6 on ll1, launched with the repository’s static server, drove real Tab, Enter, text and clipboard input at 1440 × 900, touch events in separate mobile contexts at 390 × 640 and 320 × 480, and text-only enlargement using enlargeText(2). These are browser emulations. I used my own data, then downloaded and opened the catalog’s sample.

## First verdict

The meal can be settled, corrected and carried to another browser. Hold the presentation review for the paid total at double text size. Search works for brief nouns and misses the full task phrasing.

- The Work shows three complete cards on desktop. Both short phones show one full Subtitle Studio card with its Files action. A 390 px screen also shows the top of the next preview. The expanded filter covers the top of the preview while the title and Open app line stay below it. Tapping Filters again closes it. The 320 px flow preserved 分帳, Use now, Price & split and Ledger after opening Fairshare and going Back. Files → Sample downloaded sample.json. The zero-result action restored the catalog and focused search.
- 分帳, split bill, bill split and split a bill each led to Fairshare. 字幕編輯, 編輯字幕 and edit subtitles found Subtitle Studio. 背單字, flashcard, flashcards and study vocabulary found Recall. I opened both products and returned. 手機分帳工具, 手機 分帳, 分帳工具, 手機分帳, mobile bill splitter, 背單字工具 and 剪字幕 each showed zero results even without a filter. A filter count alone did not explain why typing 分帳 after returning from Learn & practice gave zero.
- At 200% on 320 × 480, Settle shows “NT$30.1” on one line and “6 paid” below. After tapping Copy, this breaks into “NT$3”, “0.16”, “paid”. On 390 × 640 Copied also separates the final digit. The transfer amounts each remained readable. Root overflow measured zero. A check for horizontal overflow alone missed this failure.
- The desktop receipt says “2 diners · 1 items”. All keyboard operations from discovery to payment and pasting worked.

## Independent meal

I used a TWD printed total of 30.16. The four diners in order were 柳葵, Anna, 柏＋ and O’Neil. 鹽酥菇 cost 7.01 for all, Tea, iced cost 4.55 split 2 to 1 between Anna and 柏＋, 杏仁 cost 10.02 for 柳葵, 回鍋肉 cost 8.03 for O’Neil and a 2.96 service charge was shared equally. I first entered 8.13. A fixed 2.41 discount left 0.10 over, then correcting to 8.03 matched the receipt.

The line allocations give subtotals 12.52, 5.52, 4.01 and 10.52. The four proportional discounts are 0.92, 0.41, 0.30 and 0.78, summing to 2.41. Four final shares of 11.60, 5.11, 3.71 and 9.74 add to 30.16. Anna paid 10.00 and O’Neil paid 20.16. Credits are 4.89 and 10.42. The pasted message settled exactly. I also assigned all 30.16 to 柳葵 and pasted the three new transfers.

- The payment dialog blocked 20.16 short and 0.01 over, and accepted Rest for the balance. On desktop it rejected negative and three-decimal amounts. Increasing an 8.05 item to 9.05 withdrew the old transfers until the extra dollar was assigned. Applying 10% rounded the 0.905 discount to 0.91 once, suppressed stale transfers and showed the overpayment. Paying 4.07 each gave “Everyone paid their share.”
- Removing a payer required reassignment. Removing the only diner for 杏仁 required assigning the dish to someone else. Removing 柏＋ left O’Neil’s payment and private dish intact. Undo, reloading, renaming two diners, deleting 回鍋肉 and undoing the deletion preserved the intended ownership and money. A malformed backup with three payment entries for four people did not replace the active meal.
- All four individual breakdowns showed dishes, share fractions, discounts, net share and balance. CSV carried the item allocations, discount and shares, omitting advances and transfers. Copy carried the transfer instructions. JSON carried the full editable bill and undo history. A new 320 × 480 browser context imported the downloaded JSON and pasted the identical three lines into another page’s textarea. I used Ctrl+V on that page, without sending a message externally.
