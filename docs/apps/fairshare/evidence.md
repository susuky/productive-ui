# Check an itemized restaurant bill in Fairshare by susuky

[Open Fairshare](https://susuky.github.io/productive-ui/apps/fairshare/) · [Productive UI source](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) · [Calculation code](model.js) · [User guide](README.md)

The [original receipt](sample.json) has three diners, four dishes and a $3 discount. The [downloaded CSV](split.csv) contains each assignment.

| USD | Jo | Ash | Kai | Receipt |
| --- | ---: | ---: | ---: | ---: |
| Crispy duck | 12.63 | 6.32 | 0.00 | 18.95 |
| Tea eggs | 0.00 | 5.25 | 0.00 | 5.25 |
| Chilli noodles | 0.00 | 0.00 | 12.50 | 12.50 |
| Sesame cake | 2.27 | 2.26 | 2.27 | 6.80 |
| Subtotal | 14.90 | 13.83 | 14.77 | 43.50 |
| Discount | −1.03 | −0.95 | −1.02 | −3.00 |
| Total | **13.87** | **12.88** | **13.75** | **40.50** |

## Two people paid the restaurant

Download the [receipt with two payers](paid.json) and open it in Fairshare. The three shares still add up to $40.50. Jo paid $30.00 and gets back $30.00 − $13.87 = $16.13. Kai already paid $10.50, so Kai pays Jo $13.75 − $10.50 = $3.25. Ash pays Jo the full $12.88. Together they repay $16.13.

The app compares each restaurant payment with that diner’s share in integer cents. It orders the people who owe money and those due money by the size of their balances, then matches them directly. Each transfer clears at least one balance. Changing portions recalculates the list from the original payments. A mismatch with the printed receipt or the recorded payments replaces the list with the discrepancy.

Try removing Kai from the cake. Ash now pays Jo $13.94 and Kai pays Jo $1.14. Undo restores $12.88 and $3.25. On the [original four dishes](sample.json), keeping Ash’s breakdown open while removing Jo now leaves Ash open even after reload. Undo restores all three diners and keeps Ash selected.

The [browser test](https://github.com/susuky/productive-ui/blob/main/scripts/work-products/fair-test.mjs) compares the CSV before and after recording payments, checks the actual clipboard text, reopens the receipt offline and restores a downloaded JSON file in a fresh browser. [Original failure, phone comparisons and observations](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/fairshare-settlement) include a second receipt with two people owed money.

## Why does the discount move by a cent?

On the original bill, the duck divides 2 to 1 between Jo and Ash. Jo owes $12.63 for duck and $2.27 for cake. With a fixed $3 discount, Jo’s share of the saving is $3 × 14.90 ÷ 43.50, or about 102.76 cents. Ash and Kai start at about 95.38 and 101.86 cents. That leaves two cents after taking whole cents. Kai and Jo have the largest remainders, so they get one more cent each.

Now add a [service charge](service.json) as a fifth item. Choose **All** for three equal portions. These are the [exported amounts](service.csv) in USD.

| USD | Jo | Ash | Kai | Receipt |
| --- | ---: | ---: | ---: | ---: |
| Four dishes | 14.90 | 13.83 | 14.77 | 43.50 |
| Service charge | 2.00 | 2.00 | 2.00 | 6.00 |
| Subtotal | 16.90 | 15.83 | 16.77 | 49.50 |
| Discount | −1.02 | −0.96 | −1.02 | −3.00 |
| Total | **15.88** | **14.87** | **15.75** | **46.50** |

Jo’s new discount is $3 × 16.90 ÷ 49.50, about 102.42 cents. Ash’s is 95.94 cents and Kai’s is 101.64 cents. The two leftover cents now go to Ash and Kai. The $6 charge changes the amounts due by $2.01, $1.99 and $2.00.

## Check the export yourself

1. Choose **Try Sunday noodles**, expand Jo and check $14.90 − $1.03 = $13.87. Save the original **CSV**. For a percentage example, replace $3 with 12.50%. The receipt discount rounds from $5.4375 to $5.44 and the new total is $38.06. Undo before continuing.
2. Use **Add item**, enter Service charge and 6.00, and keep one share per diner. The printed $40.50 now differs by $6.00. CSV stays disabled. Tap the difference, update **Printed total** to 46.50, then download **CSV**. To start directly with the fee, use **Open JSON** with the [five-item input](service.json).
3. In a spreadsheet, add columns D through F on every row and compare with column C. For the five-item file, D2 through D6 sum to D7. D7 plus the signed discount in D8 equals D9. Repeat for columns E and F. D9 + E9 + F9 equals the printed total.

On 12 December 2026, the two linked inputs and CSV exports were checked using the local Productive UI preview in Chromium 159. The [calculation code](model.js) splits integer cents. Both exports preserve the original receipt order. Check **How shared costs and discounts split** for the rounding rules.

## Original four-dish replay

Enter the receipt from scratch. For the duck use 2, 1 and 0 shares. Set the printed total to 40.50. Before entering the discount the total is too high and CSV stays disabled. Apply a $3 discount. Remove Kai from the cake and undo. Change Jo's duck share from 2 to 3, reload offline and undo. Export CSV and JSON. Restore the JSON in a fresh browser and try 12.50% off. The new total is 38.06. Undo restores 40.50.

In the builder's Chromium run, independent CSV parsing with Python Decimal reconciled every row and diner column. For 99 identical one-cent dishes, three equal shares yielded 33, 33 and 33 cents. Repeating 2, 1 and 0 shares yielded 66, 33 and 0 cents. Across 270 generated receipts with 2–50 diners and discounts from 0 to 100%, each line summed to its price and each individual share was the floor or ceiling of the exact portion.

The app gives each diner the whole cents in their share. It awards extra cents to the eligible diners with the largest running fractional shortfall, using diner order to break ties. The discount is rounded once and split in proportion to each subtotal, with leftover cents awarded to the largest fractions.

## Screen checks

[Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

A totals-first layout hid the dishes on a short phone. Keeping diners on each line follows the shared-item interaction in [Splitwise Itemize](https://assets.splitwise.com/itemize). Shortening the group action kept all four dishes and their diners visible at 320 × 568. The workspace meter used #work, #items article and #title. At 1440 × 900 all four dishes were fully visible.

Checks used localhost with keyboard or emulated touch at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568. The initial title overflowed at 200% on the smallest phone. The repaired welcome and working receipt had no document overflow across both text enlargement modes and no rendered audit or axe findings.
