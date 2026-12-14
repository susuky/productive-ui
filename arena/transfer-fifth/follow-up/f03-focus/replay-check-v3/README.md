# Versioned SVG replay

Version: v3. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at .artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/independent-v3.

Run inside this prepared directory:

```sh
cd review
node single-tab.cjs replay-id candidate 390,320 opened
# The saved duplicate IDs are a retained v3 failure.
```


## Prepared browser copies

The source/site copies from this completed replay are preserved in [the original committed directory](https://github.com/susuky/productive-ui/tree/5536a6fd8bae68aa84289a88b7880d7b9601e043/arena/transfer-fifth/follow-up/f03-focus/replay-check-v3). The replay programs, input fixtures and original observations remain here. Create a fresh replay from the repository root:

```bash
python3 arena/transfer-fifth/follow-up/f03-focus/prepare-replay.py --version v3 --output .artifacts/svg-v3-replay
```
