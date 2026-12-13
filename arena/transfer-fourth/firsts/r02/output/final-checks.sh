#!/bin/bash
set -eo pipefail
node --check site/app.js
TMPDIR="$PWD/output" node output/check.cjs 2>&1 | tee output/test.log
python3 output/verify-csv.py | tee -a output/test.log
TMPDIR="$PWD/output" node output/secondary.cjs | tee output/viewports.log
TMPDIR="$PWD/output" node output/preview.cjs >output/screens.log
CHROME_PATH="$PWD/output/chrome.sh" TMPDIR=output node guide/scripts/shoot.mjs site/index.html --size desktop,mobile --out output/final-shots
date -u
