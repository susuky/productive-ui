#!/bin/bash
"/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome" "$@" >"/home/nvidia/ping/productive-ui/evidence/v08/film-refinement-383/upgrade-before-chrome.log" 2>&1
code=$?
printf '{"code":%s}\n' "$code" >"/home/nvidia/ping/productive-ui/evidence/v08/film-refinement-383/upgrade-before-chrome-exit.json"
exit "$code"
