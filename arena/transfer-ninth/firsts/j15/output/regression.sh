#!/bin/bash
set -eu
P="$(node -p "require('node:path').dirname(require.resolve('playwright'))")"
node "$P/cli.js" test --config output/tests/playwright.config.mjs
