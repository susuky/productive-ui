# Fairshare by susuky — split a restaurant bill by item

[Open Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) in your browser to split one itemized receipt. Pick who ate each dish, assign unequal portions and divide a bill-wide discount in proportion to what each person ordered, including their share of fees. This is the [Productive UI](https://github.com/susuky/productive-ui) web app by susuky. You can use it without an account.

> 聚餐帳單有各自點的菜、一起分的菜和折扣，幫我做一個手機上好分帳、金額完全對得上的工具。

## Check the Sunday noodles example

Choose **Try Sunday noodles** or save [the original JSON](sample.json) and use **Open JSON**. Of the $18.95 duck, Jo gets two shares, Ash one and Kai none. Everyone shares the $6.80 cake. The four dishes total $43.50. A $3 coupon brings it to **$40.50**.

| Diner | Before discount | Discount | Owes |
| --- | ---: | ---: | ---: |
| Jo | $14.90 | −$1.03 | $13.87 |
| Ash | $13.83 | −$0.95 | $12.88 |
| Kai | $14.77 | −$1.02 | $13.75 |

Tap a name under **Who owes what**. Jo owes $12.63 for duck and $2.27 for cake, less $1.03. Export **CSV** and compare it with the [itemized CSV](split.csv) and [line-by-line calculation](evidence.md). Each dish row adds up to its price, and the three totals add up to the receipt. On a phone, **Totals ↓** jumps to the diners.

## How do we split a shared fee and a coupon?

Enter the service charge printed on the receipt as a separate item. Choose **All** for equal portions or tap its name to set whole shares. Use 2, 1 and 0 to give the first person two thirds, the second one third and the last none. If prices already include service, use the listed prices alone.

In this [two-person receipt](table-fee.json), Jo ordered $20 of noodles and Ash ordered $10 of rice. Both pay $5 of a shared $10 table fee. Their subtotals are $25 and $15. The $8 coupon credits Jo $8 × 25 ÷ 40 = $5 and Ash $8 × 15 ÷ 40 = $3. **Jo owes $20 and Ash owes $12.** [Check the exported CSV](table-fee.csv).

## Enter your own receipt

1. Choose **Start a receipt**, name the diners and select a currency. **Printed total** is the optional amount due after discount.
2. Choose **Add item** and enter its full price. Tap names under each line to include or exclude people. Tap the item itself to change weights.
3. Apply one fixed or percentage **Discount** across the whole subtotal, including fees. For a coupon specific to one dish, enter that dish at its reduced price. Percentage discounts round once to cents, half up. [See how extra cents are allocated](evidence.md#where-the-extra-cents-go).
4. Check the difference against the printed total. With at least one item, **CSV** is available when the totals match or the printed total is blank. Use **Files → Download JSON** to move the editable receipt and its undo history. Restore it with **Open JSON**.

Prices in JSON are integer cents. Percentage discounts use hundredths of a percentage point. A currency selection sets the unit for the entire receipt.

The last receipt, open diner and up to 30 changes live in this browser's localStorage. Undo a change with the toolbar or Ctrl / Command + Z. Open over HTTPS or localhost once for offline use. The original artwork, example and source use the project's MIT license. [Manrope](https://github.com/susuky/productive-ui/blob/main/docs/assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.

[Calculation source](model.js) · [App source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [MIT](../../../LICENSE)
