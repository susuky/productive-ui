# Fairshare by susuky — check the itemized split

[Open Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) and choose **Try Sunday noodles**. The [original receipt](sample.json) has three diners, four dishes and a $3 discount. The [downloaded CSV](split.csv) contains each assignment.

| USD | Jo | Ash | Kai | Receipt |
| --- | ---: | ---: | ---: | ---: |
| Crispy duck | 12.63 | 6.32 | 0.00 | 18.95 |
| Tea eggs | 0.00 | 5.25 | 0.00 | 5.25 |
| Chilli noodles | 0.00 | 0.00 | 12.50 | 12.50 |
| Sesame cake | 2.27 | 2.26 | 2.27 | 6.80 |
| Subtotal | 14.90 | 13.83 | 14.77 | 43.50 |
| Discount | −1.03 | −0.95 | −1.02 | −3.00 |
| Total | **13.87** | **12.88** | **13.75** | **40.50** |

## Where the extra cents go

The [calculation](model.js) works in integer cents. With 2, 1 and 0 shares of the duck, Jo’s exact portion is 1263⅓ cents and Ash’s is 631⅔ cents. Ash gets the leftover cent. The cake costs 680 cents, so everyone starts with 226 cents. Jo and Kai get the two remaining cents because Ash already received the extra duck cent. The app tracks this shortfall across dishes, with diner order breaking ties among eligible diners.

For the $3 coupon, multiply 300 cents by each diner’s subtotal and divide by 4350 cents. The whole-cent parts are 102, 95 and 101 cents. Jo and Kai have the largest remaining fractions, so their credits become 103 and 102 cents. The three credits add up to exactly 300 cents.

With **12.50%** off instead, $43.50 × 0.125 = $5.4375 rounds once to $5.44. Jo owes $13.04, Ash $12.10 and Kai $12.92, totaling $38.06. Keeping the original printed total of $40.50 produces a $2.44 shortfall. **Undo** restores the match.

## Shared fee and coupon

Save the [table fee JSON](table-fee.json), choose **Open JSON**, then tap Ash to see the $5 fee and $3 credit. Compare **CSV** with [this export](table-fee.csv).

| USD | Jo | Ash | Receipt |
| --- | ---: | ---: | ---: |
| Noodles | 20.00 | 0.00 | 20.00 |
| Rice | 0.00 | 10.00 | 10.00 |
| Table fee · All | 5.00 | 5.00 | 10.00 |
| Subtotal | 25.00 | 15.00 | 40.00 |
| Discount | −5.00 | −3.00 | −8.00 |
| Total | **20.00** | **12.00** | **32.00** |

The fee has two equal shares. The discount uses the resulting $25 and $15 subtotals as weights. Remove the discount to see an $8 overage and disabled CSV, then undo.

## Replay

Enter the receipt from scratch. For the duck use 2, 1 and 0 shares. Set the printed total to 40.50. Before entering the discount the total is too high and CSV stays disabled. Apply a $3 discount. Remove Kai from the cake and undo. Change Jo's duck share from 2 to 3, reload offline and undo. Export CSV and JSON. Restore the JSON in a fresh browser and try 12.50% off. The new total is 38.06. Undo restores 40.50.

In the original builder’s Chromium run, independent CSV parsing with Python Decimal reconciled every row and diner column. For 99 identical one-cent dishes, three equal shares yielded 33, 33 and 33 cents. Repeating 2, 1 and 0 shares yielded 66, 33 and 0 cents. Across 270 generated receipts with 2–50 diners and discounts from 0 to 100%, each line summed to its price and each individual share was the floor or ceiling of the exact portion.

The app gives each diner the whole cents in their share. It awards extra cents to the eligible diners with the largest running fractional shortfall, using diner order to break ties. The discount is rounded once and split in proportion to each subtotal, with leftover cents awarded to the largest fractions.

## Local replay on 2026-12-12

On Chromium 159 at 1440 × 900, 390 × 844 and 320 × 568, both receipts matched their exports. Each line and diner column reconciled in Python Decimal. We also changed the discount to 12.50%, undid it, entered the fee example from scratch, reopened its JSON in a fresh session and reloaded the saved receipt offline. The two phone runs reloaded from the Totals link.

## Original screen checks

[Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

A totals-first layout hid the dishes on a short phone. Keeping diners on each line follows the shared-item interaction in [Splitwise Itemize](https://assets.splitwise.com/itemize). Shortening the group action kept all four dishes and their diners visible at 320 × 568. The workspace meter used #work, #items article and #title. At 1440 × 900 all four dishes were fully visible.

Checks used localhost with keyboard or emulated touch at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568. The initial title overflowed at 200% on the smallest phone. The repaired welcome and working receipt had no document overflow across both text enlargement modes and no rendered audit or axe findings.
