# Original Share workflow replay

The [fixed method](METHOD-FROZEN.md) and [twelve independent observations](review.md) retain the original review decisions. All twelve links decode and reopen correctly. Four products fail the original implementation connection criterion; their generated links and observed successful transfers remain available.

From the repository root:

```sh
python3 arena/transfer-sixth/adjudication/G11/prepare-replay.py --output .artifacts/share-replay
cd .artifacts/share-replay
node replay.cjs fresh-share
```

Use the repository's installed Playwright and Chromium. The prepared directory links to the preserved first products and copies the recorded test script, changing only its root and product-directory paths. No product source is changed. Each run name must be new. The script records the original upstream and all twelve anonymous products, with off-origin requests blocked before navigation, actual copied URLs, an independent decoder, executing source paths and fresh receiving contexts.

The [original raw groups](../../reviews/graph-notes/) retain their own G11 verdicts. [The study recomputation](../../recompute.py) uses the complete uniform adjudication for G11 and keeps each earlier observation alongside it. Preference orders are unchanged.
