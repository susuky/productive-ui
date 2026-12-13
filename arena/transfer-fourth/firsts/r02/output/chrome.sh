#!/bin/sh
exec "$(node -p "require('playwright').chromium.executablePath()")" --no-sandbox --disable-gpu "$@"
