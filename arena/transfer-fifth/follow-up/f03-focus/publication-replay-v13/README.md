# Versioned SVG replay

Version: v13. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at arena/transfer-fifth/follow-up/f03-focus/independent-v13.

Run inside this prepared directory:

```sh
cd review
node check-12.cjs palDelete
node check-16.cjs angle,touchshift,step
# The reviewed palette deletion and original upstream behavior failures remain visible.
# Full contract: bash replay.sh
```
