#!/bin/sh
exec "$CHROMIUM_BIN" --disable-background-networking --disable-gpu --disable-dev-shm-usage --no-sandbox --lang=en-US '--proxy-server=http://127.0.0.1:1' '--proxy-bypass-list=127.0.0.1;localhost' '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost' "$@" 2>>"$PWD/output/shoot-browser.log"
