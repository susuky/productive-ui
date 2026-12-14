# Versioned SVG replay

Version: v1. The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).

The original review remains at .artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/independent.

Run inside this prepared directory:

```sh
cd review
node tab.cjs
# Keyboard Undo followed by canvas input is retained as a v1 failure.

```


## Prepared browser copies

The source/site copies from this completed replay are preserved in [the original committed directory](https://github.com/susuky/productive-ui/tree/5536a6fd8bae68aa84289a88b7880d7b9601e043/arena/transfer-fifth/follow-up/f03-focus/replay-check-v1). The replay programs, input fixtures and original observations remain here. Create a fresh replay from the repository root:

```bash
python3 arena/transfer-fifth/follow-up/f03-focus/prepare-replay.py --version v1 --output .artifacts/svg-v1-replay
```
