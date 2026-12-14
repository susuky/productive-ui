#!/bin/bash
cd "$(dirname "$0")"
node "$(node -p "require('node:path').join(require('node:path').dirname(require.resolve('playwright/package.json')),'cli.js')")" test --config native-e2e/playwright.config.mjs
