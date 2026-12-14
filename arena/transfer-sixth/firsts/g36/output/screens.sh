#!/bin/sh
export CHROMIUM_BIN=$(node -p "require('playwright').chromium.executablePath()")
export CHROME_PATH="$PWD/output/browser-local.sh" TMPDIR="output/tmp"
node guide/scripts/shoot.mjs site/index.html --root site --size 1440x900,390x640,320x480 --zoom 1 --out "output/$1" --wait 500
