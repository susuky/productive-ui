# Fairshare by susuky — Split a restaurant bill by item

[Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) is the free browser bill splitter in [susuky/productive-ui](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare). Type each dish and its full price, assign portions by diner, then compare the itemized split with the printed receipt. No account or receipt upload is required.

[Try a $28.39 dinner](https://susuky.github.io/productive-ui/apps/fairshare/#service-example) · [Check the math](https://susuky.github.io/productive-ui/apps/fairshare/service-charge.html) · [Input JSON](service-charge.json) · [Expected CSV](service-charge.csv)

## How do I split a service charge and a discount?

A service charge, tax or tip is an item. Enter its printed amount once. **All** gives each diner one share. Edit the shares to charge a subset or assign unequal portions. For example, 2, 1 and 0 assign two thirds, one third and nothing. Leave out charges already included in the dishes.

**Discount** accepts a positive fixed amount or percentage for the entire receipt. Each person saves a fraction of that discount equal to their share of the subtotal, including fees. For a percentage, round the discount once, half up to the nearest cent. Use the exact printed saving as a fixed amount when the restaurant used a different base.

In Dumpling dinner, Jo and Ash split $18 dumplings two to one. Kai orders $10.55 noodles. A $3 fee adds $1 per person. The subtotal is $31.55 and 10% off is $3.155, rounded to $3.16. Jo pays $11.70, Ash $6.30 and Kai $10.39. Add them to check the $28.39 total. [Inspect every row and try changing the fee](evidence.md#dumpling-dinner).

## How do I check a printed receipt?

[Sunday noodles JSON](sample.json) · [Sunday noodles CSV](split.csv) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) · [MIT](../../../LICENSE)

> 聚餐帳單有各自點的菜、一起分的菜和折扣，幫我做一個手機上好分帳、金額完全對得上的工具。

1. Start a receipt and enter the diners. The optional printed total is the amount due after the discount. Fairshare shows any difference and enables CSV once it matches.
2. Add each dish at its full price. Tap the diners under the line to include or exclude them. Choose **All** to share it evenly with the whole table. Enter a common cost such as a service charge as its own item.
3. Tap the dish name for uneven portions. Enter 2, 1 and 0 to give the first diner two thirds, the second one third and the last none.
4. Apply a fixed or percentage discount. Select a name under **Who owes what** to see portions, cents, subtotal and discount. On phones the link at the top of the receipt jumps to the totals.
5. Use **CSV** for the itemized split or **Files → Download JSON** to keep editing on another device. **Open JSON** restores it.

Try the original Sunday noodles example to divide duck in two unequal portions, share a cake and take $3 off the bill. Prices in JSON are integer cents. Percentage discounts use hundredths of a percentage point. A currency selection sets the unit for the entire receipt.

The last receipt, open diner and up to 30 changes live in this browser's localStorage. Undo a change with the toolbar or Ctrl / Command + Z. Open over HTTPS or localhost once for offline use. The original artwork, example and source use the project's MIT license. [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt) uses the SIL Open Font License.
