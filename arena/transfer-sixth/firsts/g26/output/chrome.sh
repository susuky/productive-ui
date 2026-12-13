#!/bin/sh
exec /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome --disable-gpu --no-sandbox --disable-background-networking --host-resolver-rules='MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost' "$@" 2>>output/chrome-log.txt
