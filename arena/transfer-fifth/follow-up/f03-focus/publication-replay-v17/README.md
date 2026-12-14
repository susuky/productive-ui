# Versioned SVG replay

Version: v17. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at arena/transfer-fifth/follow-up/f03-focus/independent-v17.

Run inside this prepared directory:

```sh
cd review
OUT=fresh-replay node edges.cjs
OUT=fresh-replay node after.cjs
# Unit radius and text continuation remain failures in this retained version.
# Full contract: bash replay.sh
```
