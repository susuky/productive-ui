#!/bin/bash
set -eo pipefail
CHROME_PATH="$PWD/output/chromium-disable-gpu" node guide/scripts/shoot.mjs site/index.html --size desktop,mobile,320x568 --out "output/$1" 2>&1 | tee "output/$1.log"
