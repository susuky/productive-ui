# Fairshare receipt check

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
