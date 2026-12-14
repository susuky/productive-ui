# Versioned SVG replay

Version: v22. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at arena/transfer-fifth/follow-up/f03-focus/independent-v22.

Run inside this prepared directory:

```sh
cd review
bash rerun.sh alpha 1440 390 320
# Fractional opacity truncation remains a recorded failure.
# Upstream control: bash rerun.sh upstream 1440
```
