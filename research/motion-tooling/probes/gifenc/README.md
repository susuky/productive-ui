# gifenc replay

Two 2×2 GIFs exercise palette quantization, frame colors, looping, delay rounding,
transparency, and disposal. Pillow independently decodes the output and checks
the expected pixels. This is a correctness probe for those cases.

Source: [mattdesl/gifenc](https://github.com/mattdesl/gifenc), package version 1.0.3,
commit `27db5b982dba701ca440b55ea36fad3999040973`.

Requirements: Node.js and Python 3 with Pillow. Preparing requires access to
`raw.githubusercontent.com`.

Run from the Productive UI repository root, using its ignored `.artifacts/`
directory:

```sh
mkdir -p .artifacts/support-motion/replay/gifenc
cp research/motion-tooling/probes/gifenc/prepare.py research/motion-tooling/probes/gifenc/probe.mjs research/motion-tooling/probes/gifenc/verify.py research/motion-tooling/probes/gifenc/result.json research/motion-tooling/probes/gifenc/README.md .artifacts/support-motion/replay/gifenc/
cd .artifacts/support-motion/replay/gifenc
python3 prepare.py
node probe.mjs
python3 verify.py
```

`prepare.py` downloads eight source modules, their package metadata, and the MIT
license from that exact commit into `upstream/`. It does not install packages.

`probe.mjs` writes `opaque.gif` and `transparent.gif`. `verify.py` writes a
compact `result.json` after all assertions pass. The included result records the
observed run on Node 24.24.0, Python 3.12.16, and Pillow 13.0.0.

Expected observations:

| Case | Frames | Delays | Pixel result | Observed bytes |
| --- | --- | --- | --- | --- |
| Opaque | 2 | 80, 80 ms from 75 ms inputs | Red, then green | 99 |
| Transparent | 2 | 100, 120 ms | Second-frame alpha 0,255,255,0 | 112 |

Both outputs are 2×2 and have loop value 0. Byte lengths are recorded observations;
the assertions check decoded dimensions, frames, loop, timing, and pixels.
