#!/bin/bash
set -e
cd "$(dirname "$0")"
mkdir -p "$1"
cp baseline/{upstream-round.svg,direct.svg,Pine-海灣.svg} "$1/"
cd "$1"
for mode in candidate compact native; do node ../baseline/events.cjs "$mode" > "events-$mode.log" 2>&1; grep -E '\["|ERROR' "events-$mode.log" | grep -v '\[\[' | cut -c1-222 | head -5; done
