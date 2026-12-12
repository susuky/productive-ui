# Check an itemized restaurant bill with Fairshare by susuky

[Open the bill splitter](https://susuky.github.io/productive-ui/apps/fairshare/) · [Instructions](README.md)

## Dumpling dinner

[Open this receipt](https://susuky.github.io/productive-ui/apps/fairshare/#service-example) or load [the input JSON](service-charge.json) with **Open JSON**. The [expected CSV](service-charge.csv) and [worked example](service-charge.html) use the same amounts.

| USD | Jo | Ash | Kai | Bill |
| --- | ---: | ---: | ---: | ---: |
| Dumplings (2, 1, 0) | 12.00 | 6.00 | 0.00 | 18.00 |
| Noodles (0, 0, 1) | 0.00 | 0.00 | 10.55 | 10.55 |
| Service charge (1, 1, 1) | 1.00 | 1.00 | 1.00 | 3.00 |
| Subtotal | 13.00 | 7.00 | 11.55 | 31.55 |
| Discount (10%) | −1.30 | −0.70 | −1.16 | −3.16 |
| Total | **11.70** | **6.30** | **10.39** | **28.39** |

1. Add each row across. Then add the three item amounts down each column and deduct the discount once. The four totals should agree with the final row.
2. Compute $31.55 × 10% = $3.155, rounded up to $3.16. Allocate 316 cents in proportion to the subtotals. The whole cents are 130, 70 and 115. Kai's fraction is largest, so Kai gets the last cent and pays $11.55 − $1.16 = $10.39.
3. Remove Kai from **Service charge**. Jo and Ash now pay $1.50 of the fee each. Net amounts change to $12.15, $6.75 and $9.49. The receipt still matches $28.39. Inspect each name under **Who owes what** to check assignments, then choose **All** on that line to restore the original split.
4. Rebuild the three items with a printed total of $28.39. Before applying the discount, expect $3.16 over and a disabled CSV button. Enter 10% or a fixed $3.16. Download the CSV and compare with the table.

In a local Chromium replay on 2026-12-12 UTC, the manually entered receipt, example download and JSON restore agreed on $28.39. Reloading offline and undoing a change restored the original three amounts.

## Sunday noodles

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

## Replay

Enter the receipt from scratch. For the duck use 2, 1 and 0 shares. Set the printed total to 40.50. Before entering the discount the total is too high and CSV stays disabled. Apply a $3 discount. Remove Kai from the cake and undo. Change Jo's duck share from 2 to 3, reload offline and undo. Export CSV and JSON. Restore the JSON in a fresh browser and try 12.50% off. The new total is 38.06. Undo restores 40.50.

In the builder's Chromium run, independent CSV parsing with Python Decimal reconciled every row and diner column. For 99 identical one-cent dishes, three equal shares yielded 33, 33 and 33 cents. Repeating 2, 1 and 0 shares yielded 66, 33 and 0 cents. Across 270 generated receipts with 2–50 diners and discounts from 0 to 100%, each line summed to its price and each individual share was the floor or ceiling of the exact portion.

The app gives each diner the whole cents in their share. It awards extra cents to the eligible diners with the largest running fractional shortfall, using diner order to break ties. The discount is rounded once and split in proportion to each subtotal, with leftover cents awarded to the largest fractions.

## Screen checks

[Desktop](preview.jpg) · [390 × 844](phone.jpg) · [320 × 568](short.jpg)

A totals-first layout hid the dishes on a short phone. Keeping diners on each line follows the shared-item interaction in [Splitwise Itemize](https://assets.splitwise.com/itemize). Shortening the group action kept all four dishes and their diners visible at 320 × 568. The workspace meter used #work, #items article and #title. At 1440 × 900 all four dishes were fully visible.

Checks used localhost with keyboard or emulated touch at 1440 × 900, 390 × 844, 390 × 610 and 320 × 568. The initial title overflowed at 200% on the smallest phone. The repaired welcome and working receipt had no document overflow across both text enlargement modes and no rendered audit or axe findings.
