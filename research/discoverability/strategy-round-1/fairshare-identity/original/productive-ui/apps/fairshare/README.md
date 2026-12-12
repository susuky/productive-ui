# Fairshare

[Split a receipt](https://susuky.github.io/productive-ui/apps/fairshare/) · [Example receipt](sample.json) · [Itemized CSV](split.csv) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Evidence](evidence.md) · [Source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) · [MIT](../../../LICENSE)

> 聚餐帳單有各自點的菜、一起分的菜和折扣，幫我做一個手機上好分帳、金額完全對得上的工具。

1. Start a receipt and enter the diners. The optional printed total is the amount due after the discount. Fairshare shows any difference and enables CSV once it matches.
2. Add each dish at its full price. Tap the diners under the line to include or exclude them. Choose **All** to share it evenly with the whole table. Enter a common cost such as a service charge as its own item.
3. Tap the dish name for uneven portions. Enter 2, 1 and 0 to give the first diner two thirds, the second one third and the last none.
4. Apply a fixed or percentage discount. Select a name under **Who owes what** to see portions, cents, subtotal and discount. On phones the link at the top of the receipt jumps to the totals.
5. Use **CSV** for the itemized split or **Files → Download JSON** to keep editing on another device. **Open JSON** restores it.

Try the original Sunday noodles example to divide duck in two unequal portions, share a cake and take $3 off the bill. Prices in JSON are integer cents. Percentage discounts use hundredths of a percentage point. A currency selection sets the unit for the entire receipt.

The last receipt, open diner and up to 30 changes live in this browser's localStorage. Undo a change with the toolbar or Ctrl / Command + Z. Open over HTTPS or localhost once for offline use. The original artwork, example and source use the project's MIT license. [Manrope](../../assets/fonts/Manrope-OFL.txt) uses the SIL Open Font License.
