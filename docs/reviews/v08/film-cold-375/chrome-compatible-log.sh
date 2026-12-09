#!/bin/sh
"/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome" "$@" 2>>"/home/nvidia/ping/productive-ui/evidence/v08/film-cold-375/chrome-compatible-stderr.log"
code=$?
printf "%s\n" "$code" >>"/home/nvidia/ping/productive-ui/evidence/v08/film-cold-375/chrome-compatible-exit.log"
exit "$code"
