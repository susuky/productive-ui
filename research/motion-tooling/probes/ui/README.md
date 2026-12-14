# UI motion tooling replay

These probes exercise the exact APIs reviewed on 2026-12-15. This directory contains our probe code, its original Lottie shape fixture, and compact observations. Upstream scripts are fetched into the replay working directory.

## Requirements and inputs

- Node.js; the numeric probe was run with Node 24.24.0.
- Python 3 for the standard-library download step.
- Productive UI's existing Playwright installation for the browser probe.
- Chrome at /usr/bin/google-chrome, or set CHROME_BIN to an existing executable.

| Local source | Reviewed version |
| --- | --- |
| sources/ola.mjs | Ola 1.2.2 |
| sources/shifty.node.cjs | Shifty 3.0.9; official gh-pages artifact |
| sources/tweenjs.js | Package 1.0.2; the checked-in bundle reports 1.0.0, built 2017-09-14 |
| sources/lottie.min.js | Lottie-web 5.13.0, full player |

## Prepare and run

Start from the Productive UI repository root; the commands below then enter the ignored artifacts directory. Both probes read sources/ and write their results relative to the current working directory. The browser probe resolves Playwright from PUI_ROOT. The commands use existing dependencies.

```bash
export PUI_ROOT="$PWD"  # Run this line from the Productive UI root.
mkdir -p "$PUI_ROOT/.artifacts/support-motion/replay/ui/sources"
cd "$PUI_ROOT/.artifacts/support-motion/replay/ui"

python3 - <<'PY'
from pathlib import Path
from urllib.request import urlopen

urls = {
    "ola.mjs": "https://raw.githubusercontent.com/franciscop/ola/b269059c570405421acfcc55c84b3347cbeb0674/ola.js",
    "shifty.node.cjs": "https://raw.githubusercontent.com/jeremyckahn/shifty/022ee1d6845909d271e454ad5caf42767bc53523/shifty.node.js",
    "tweenjs.js": "https://raw.githubusercontent.com/CreateJS/TweenJS/6df2b9ce7e68d3d824cc490b67cab2bc3204810a/lib/tweenjs.js",
    "lottie.min.js": "https://raw.githubusercontent.com/airbnb/lottie-web/bede03d25d232826e0c9dca1733d542d8a7754fb/build/player/lottie.min.js",
}
Path("sources").mkdir(exist_ok=True)
for name, url in urls.items():
    with urlopen(url, timeout=30) as response:
        Path("sources", name).write_bytes(response.read())
PY

node "$PUI_ROOT/research/motion-tooling/probes/ui/probe.cjs"
CHROME_BIN=/usr/bin/google-chrome node "$PUI_ROOT/research/motion-tooling/probes/ui/lottie-probe.cjs"
```

Outputs: numeric-results.json and lottie-results.json; a failed run writes numeric-failure.json or lottie-failure.json with completed observations and the error. The numeric probe has no browser dependency. The Lottie fixture is embedded in lottie-probe.cjs and makes no asset requests.

## What the observations establish

- Ola: numeric interpolation, position/velocity continuity during retargeting, zero-duration set semantics, and input-object reuse.
- Shifty: numeric seek, stop resolving its completion promise, the shared heartbeat continuing after stop, cancel-then-dispose cleanup, and the expected error from disposing an active tween.
- TweenJS: seek, override, target cleanup, and the bundle's own version metadata.
- Lottie: SVG rendering, autoplay under reduced motion, explicit static frames, and DOM/registry cleanup through 20 mount/seek/destroy cycles.

observed-results.json preserves the nine numeric observations and four Lottie observations from the completed investigation. Numeric execution and the Lottie browser probe were replayed successfully on ll1. The controlled-clock checks describe API behavior; browser rendering throughput was not measured.

## Initial mistakes retained in the record

1. The first TweenJS probe assumed a new tween began at position 0. Its rawPosition starts at -1, so tick(150) reached 149 ms and produced 50.333333 instead of 50. The corrected probe explicitly calls setPosition(0) before ticking.
2. The first local browser attempt used /usr/bin/chromium, a wrapper whose underlying /usr/lib/chromium/chromium binary was absent. It failed before loading Lottie. The ll1 replay used /usr/bin/google-chrome and completed.
3. The initial Shifty lookup used main/dist/shifty.node.js. The tested official artifact is on gh-pages; the pinned artifact commit above was deployed from main commit cfef1157a8f9278e7ca4d4e5723c53faad8ed31e.
4. Shifty dispose-while-active is intentionally labeled api_misuse. The probe verifies the correct cancel-then-dispose sequence separately. Ola set(values, 0) retaining the old duration is recorded as an integration contract.
