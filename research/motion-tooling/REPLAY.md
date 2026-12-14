# Reproduce the motion-tooling observations

Run from the Productive UI repository root. Existing project development tools are Playwright 1.65.2 and axe-core 4.14.1; the original browser was Google Chrome 152.0.7977.82. Use the installed browser, or adapt the documented channel to an available installation. The probes are short functional experiments.

## Motion, Anime.js, Konva and affectUI

Copy only our probes into ignored artifacts:

~~~bash
python3 - <<'PY'
from pathlib import Path
from shutil import copytree
for name in ("runtime", "affectui"):
    copytree(Path("research/motion-tooling/probes") / name,
             Path(".artifacts/motion-tooling-replay") / name,
             dirs_exist_ok=True)
PY
npm install --prefix .artifacts/motion-tooling-replay/runtime --no-save --package-lock=false --ignore-scripts --no-audit --no-fund --legacy-peer-deps motion@15.0.2 animejs@5.0.1 konva@10.14.0 react@19.3.1 react-dom@19.3.1 esbuild@0.28.2
python3 .artifacts/motion-tooling-replay/affectui/prepare.py
node .artifacts/motion-tooling-replay/runtime/probe.mjs
node .artifacts/motion-tooling-replay/affectui/run-probe.mjs
node .artifacts/motion-tooling-replay/affectui/run-live-preference-followup.mjs
~~~

This preserves the relative imports to the project Playwright, axe-core and original Productive UI helper. Runtime output goes to the copied runtime directory; affectUI results go to its evidence directory. Sources come from exact affectUI commit `2ade127c5eaf36fa367a3e9353037c1b9f2a736c`. The replay downloads five operated files and the upstream license. The original 128-file inventory is preserved in [affectui-inventory.json](evidence/affectui-inventory.json).

The runtime probe has 16 asserted capability checks plus live-preference observations. The portable version types an edited multilingual draft before exit/reentry. The originally recorded browser.json predates that stronger input step; subsequent replay is retained separately.

The affectUI runner records pass, observed-failure and observed-contract-limit separately. A successful runner exit means the observations were collected; read each case's result. The initial set is 13 cases, with three focused follow-ups that identify actual transition properties and Chrome keyboard behavior. The unresolved Promise is deliberately outside the component's declared void callback contract.

## Numeric engines and Lottie

Follow [probes/ui/README.md](probes/ui/README.md) from the repo root. It downloads four pinned upstream scripts into an ignored working directory and runs our probes using the existing project Playwright. Numeric cases use a controlled clock and require no browser. Lottie loads the full 5.13.0 player with an embedded original shape animation.

The original numeric run was Node 24.24.0; the ll1 browser run used Node 24.15.0. Nine numeric observations and four Lottie observations are preserved. No throughput result is inferred.

## gifenc

Follow [probes/gifenc/README.md](probes/gifenc/README.md). Its preparation downloads eight small source modules, package metadata and license at commit `27db5b982dba701ca440b55ea36fad3999040973`. Node encodes the frames and Python/Pillow decodes them.

The original runtime was Node 24.24.0, Python 3.12.16 and Pillow 13.0.0. If Pillow is unavailable, use a disposable Python environment for this replay. Rendering Manim, Motion Canvas or LUME is not part of this test set; their review is documented as source inspection.

## Interpret timing and errors

Pixel positions sampled during an active transition vary with scheduling. Compare the behavior and stated tolerances; the original observations are retained in evidence/. GIF pixels, frame order and delays have exact assertions.

The first TweenJS probe's rawPosition assumption and the initial missing local Chromium binary are documented in the UI replay README. Neither was attributed to an upstream library defect. No downloaded third-party bundle, npm installation or generated screenshot is committed.
