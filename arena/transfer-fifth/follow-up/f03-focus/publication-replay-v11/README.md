# Versioned SVG replay

Version: v11. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at arena/transfer-fifth/follow-up/f03-focus/independent-v11.

Run inside this prepared directory:

```sh
cd review
node isolated.cjs
node groupColor.cjs
# Redo after leaving text focus and grouped palette deselection are retained v11 failures. Each preparation uses fresh checks/, screens/ and native/ folders.
```
