#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
export JSON_NOTES_ROOT="$(cd ../.. && pwd)"
out="replay-$(date -u +%Y%m%d-%H%M%S)"
mkdir -p "$out/traces"
cp *.cjs sheets.sh "$out/"
cd "$out"
node orientation.cjs
node load-sample.cjs
node edit-probe.cjs
node compose-probe.cjs
node visual.cjs
STAGE=visual bash sheets.sh open initial active
node desktop.cjs
node phone.cjs
ONLY='V07 V19 V08' SIZE=320x480 node retry.cjs
ONLY=V19 STAGE=digit node digit.cjs
ONLY=V19 STAGE=tap2 node tap2.cjs
node inspect.cjs
printf 'Evidence in %s\n' "$PWD"
