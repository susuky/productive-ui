#!/bin/bash
exec "$BROWSER" --disable-gpu --no-sandbox --disable-dev-shm-usage "$@"
