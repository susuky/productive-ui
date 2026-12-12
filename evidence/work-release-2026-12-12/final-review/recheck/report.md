# Scope independent recheck

All three previously reported failures were resolved in the frozen local files at 1440×900, 390×640 and 320×480. I replayed the original example journey on a loopback server, inspected the phone screenshots and rendered PDFs, read both PDFs as text per width, then checked reload, JSON export and reopening the original.

1. After pasting 123.456 into Creative direction and changing quantity to 2, Chromium’s PDF contains the item name, invalid price and correction instructions only. No client quote or stale total is printed. The app print action also flags the invalid input.
2. The two-decimal message stays visible after changing quantity. Editing to 123.45 clears it. Preview and the corrected PDF show 2 × 123.45 = 246.90 and USD 4,146.90 total. The unselected USD 450 option stays separate.
3. Immediately typing Red Sun Tours after duplication leaves all characters visible in the focused field even at 320×480. The confirmation occupies zero pixels. After reload and export the copy retains sun@red.example, 123.45 and quantity 2. The original Morrow Coffee record retains its original contact, price 600 and quantity 1.

The sample’s free-text title still refers to Morrow when the user changes only recipient fields. The editor uses the last valid price while an invalid draft is highlighted. The corrected printout has only the new client’s contact.

Scope of this recheck was English Chromium print-to-PDF, desktop and touch emulation. Physical keyboards on phones, other browser print engines, public deployment and installation were outside this run. The original evidence remains in the parent folder. Each edge-* directory here holds screenshots, both PDFs and their text, after.json and journey.json.
