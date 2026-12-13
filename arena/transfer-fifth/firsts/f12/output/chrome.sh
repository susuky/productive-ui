#!/bin/bash
exec /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome --disable-gpu --no-sandbox "$@" 2>>output/chrome.log
