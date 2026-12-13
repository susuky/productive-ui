#!/bin/bash
export TMPDIR="/proc/$$/cwd/output"
export CHROME_PATH="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
node "output/$1.cjs" "$2" > "output/$2.log" 2>&1
result=$?
head -60 "output/$2.log"
date -u
exit $result
