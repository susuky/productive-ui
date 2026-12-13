#!/bin/sh
exec "$(node -p 'require("playwright").chromium.executablePath()')" --disable-gpu --no-sandbox "$@"
