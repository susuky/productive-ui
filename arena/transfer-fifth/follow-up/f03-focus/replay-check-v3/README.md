# Versioned SVG replay

Version: v3. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at .artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/independent-v3.

Run inside this prepared directory:

```sh
cd review
node single-tab.cjs replay-id candidate 390,320 opened
# The saved duplicate IDs are a retained v3 failure.
```
