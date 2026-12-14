#!/bin/sh
exec "$BROWSER_EXE" --disable-gpu --no-sandbox --disable-background-networking "$@" 2>>output/chrome.log
