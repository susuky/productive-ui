# Versioned SVG replay

Version: v12. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at arena/transfer-fifth/follow-up/f03-focus/independent-v12.

Run inside this prepared directory:

```sh
cd review
node replay.cjs fresh-replay clipboard
# The reviewed editor preserves its six unit-paste failures; the upstream control passes.
# Full original contract: node replay.cjs full-replay
```
