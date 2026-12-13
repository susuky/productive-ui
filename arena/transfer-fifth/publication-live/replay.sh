#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
node journey.cjs
node crawl.cjs
node blind.cjs
node sitemap.cjs
node static.cjs
node links.cjs
node supplement.cjs
node native.cjs f01 f02 f04 f05 f07 f08 f10 f11
LEGACY_FILES=1 node native.cjs f03 f06 f09 f12
LEGACY_FILES=1 node keys.cjs
node audio.cjs
python3 audit.py
python3 parse-files.py
python3 result.py

