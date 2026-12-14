#!/usr/bin/env bash
set -o pipefail
TMPDIR="$PWD/output" CHROME_PATH="$PWD/output/chrome.cjs" node guide/scripts/shoot.mjs site/index.html --root site --size 1440x900,320x480 --out output/"$1" 2>&1 | tee output/"$1".log
