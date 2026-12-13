#!/usr/bin/env bash
TMPDIR=output CHROME_PATH="$PWD/output/browser" node guide/scripts/shoot.mjs site/index.html --root site --size desktop,mobile --out output/check > output/check.log 2>&1
code=$?
cat output/check.log
exit $code
