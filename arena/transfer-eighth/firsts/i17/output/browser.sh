#!/bin/sh
exec "$(node -p "require('playwright').chromium.executablePath()")" --no-sandbox --disable-gpu --disable-background-networking --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1" "$@"
