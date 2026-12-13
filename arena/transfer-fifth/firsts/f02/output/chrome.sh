#!/bin/sh
exec /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome --disable-gpu --no-sandbox --disable-background-networking "$@"
