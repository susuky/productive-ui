#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "$0")"
date -u +%FT%TZ
for script in line-diff preview checks keyboard phone; do
  echo "$script"
  node "$script.cjs"
done
date -u +%FT%TZ
