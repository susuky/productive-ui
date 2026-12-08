# Native decode repair

The first replay calculated the correct schedule, then failed when the duration selector had no native activities. Its complete runner, native bridge, calculation helper and failure output are preserved under the attempt-1 folders.

The official-consumer diagnostic in attempt-2 used the same XML and browser. Decoding the selected model while mxCodec owned the complete two-page XML produced only cell 0. Decoding that same selected mxGraphModel in its own XML document produced all 13 native cells, including the five activity duration properties and six dependencies.

Attempt 3 uses a standalone document containing the selected mxGraphModel for mxCodec decoding. Saving still replaces only that page's root in the original full mxfile document, retaining the second page and document metadata.

Run from the project root:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 .artifacts/schedule-native-235/runner-attempt-3.py
```

All replay outputs go to evidence/v08/schedule-native-235/attempt-3. The original input and the outputs of attempts 1 and 2 remain in place. The bridge retains root's exact Chromium 1255 executable; existing reader and editorial exporter use their normal launch paths.
