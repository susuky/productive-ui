# Fairshare by susuky — Itemized restaurant bill splitter

[Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) is a free browser tool in [susuky’s Productive UI](https://github.com/susuky/productive-ui). Set portions **per dish**, divide shared costs and discounts, then enter who paid the restaurant to see who pays whom back. Open the link on a phone or computer and choose **Start a receipt** or **Try Sunday noodles**. No account or install is needed.

[Example receipt](sample.json) · [Two-payer example](paid.json) · [Itemized CSV](split.csv) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) · [MIT](../../../LICENSE)

> 聚餐帳單有各自點的菜、一起分的菜和折扣，幫我做一個手機上好分帳、金額完全對得上的工具。

## Split a restaurant bill by item

1. Start a receipt and enter the diners. The optional printed total is the amount due after the discount. Fairshare shows any difference and enables CSV once it matches.
2. Add each dish at its full price. Tap the diners under the line to include or exclude them. Choose **All** to share it evenly with the whole table. Enter a common cost such as a service charge as its own item.
3. Tap the dish name for uneven portions. Enter 2, 1 and 0 to give the first diner two thirds, the second one third and the last none.
4. Apply a fixed or percentage discount. Select a name under **Who owes what** to see portions, cents, subtotal and discount. On phones the link at the top of the receipt jumps to the totals.
5. If someone covered the bill, choose **Who paid?** next to the totals. Enter what each person paid the restaurant. Use **All** for one payer, or **Rest** to put the unassigned amount on a diner. Select **Save payments**, then **Copy** to paste the repayment list into a message.
6. Use **CSV** for the itemized split or **Files → Download JSON** to keep editing on another device. **Open JSON** restores the receipt, payments and undo history.

## Who pays whom back?

On **Sunday noodles**, enter **30** for Jo, tap **Rest** beside Kai and save. You can also download the [two-payer JSON](paid.json) and choose **Open JSON**. On a phone, tap **Settle ↓**.

| Diner | Share after discount | Paid at restaurant | Repayment |
| --- | ---: | ---: | --- |
| Jo | $13.87 | $30.00 | Gets $16.13 back |
| Ash | $12.88 | $0.00 | Pays Jo $12.88 |
| Kai | $13.75 | $10.50 | Pays Jo $3.25 |

Tap **Payments** to correct or clear what diners paid. Changing a dish recalculates the repayments. If the receipt total changes, the slip shows what still needs correcting before you can copy it. Each repayment is a suggestion for the group. **Copy** puts the names and amounts on your clipboard.

The [itemized CSV](split.csv) always shows the cost of the meal. The [worked example](evidence.md#two-people-paid-the-restaurant) shows how the payments reconcile with each share.

## How do shared costs and discounts split?

Add the amount printed for a service charge, tip or tax as a positive item. Choose **All** for equal portions, or edit the shares for that specific cost. A $6 fee with shares of 1, 1, 1 adds $2 to each subtotal. Shares of 2, 1, 0 allocate $4, $2 and $0.

Enter one positive **Discount** as money or a percentage. It applies to the whole receipt, including any fees. A percentage rounds once to cents, half up. Each diner’s starting discount is the receipt discount multiplied by their subtotal and divided by the total before discount. Allocate the remaining cents to the largest fractional parts, breaking ties by diner order. Open any diner to see the actual amounts used.

| Sunday noodles · USD | Before discount | Discount | Jo | Ash | Kai | Printed total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Four dishes](sample.json) · [CSV](split.csv) | 43.50 | 3.00 | 13.87 | 12.88 | 13.75 | 40.50 |
| [With $6 service](service.json) · [CSV](service.csv) | 49.50 | 3.00 | 15.88 | 14.87 | 15.75 | 46.50 |

Open **Check the math** on the welcome receipt or download either JSON and select **Open JSON**. To compare your export, sum the three diner columns on each CSV row. The sum should match the USD column. For each diner, add the signed Discount to Subtotal and compare with Total. See the [worked examples and replay](evidence.md) and [calculation code](model.js).

## Keep editing

Prices and printed totals in JSON are integer cents. Receipts with recorded payments also include a `paid` array in cents, in diner order. Percentage discounts use hundredths of a percentage point. A currency selection sets the unit for the entire receipt.

The last receipt, open diner and up to 30 changes live in this browser's localStorage. Undo a change with the toolbar or Ctrl / Command + Z. Open over HTTPS or localhost once for offline use. The original artwork, example and source use the project's MIT license. [Manrope](../../assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.
