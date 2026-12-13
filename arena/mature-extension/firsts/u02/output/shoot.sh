#!/bin/bash
export CHROME_PATH="$PWD/output/local-chrome"
export TMPDIR=/proc/self/cwd/output/tmp
mkdir -p output/tmp
node guide/scripts/shoot.mjs "$1/index.html" --root "$1" --size 1280x760,320x480 --out "output/$2" "${@:3}" 
