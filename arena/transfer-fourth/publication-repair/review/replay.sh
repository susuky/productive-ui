#!/usr/bin/env bash
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d "$here/visit-XXXXXX")"
printf '本次重播的紀錄保存在 %s\n' "$work"
cp "$here"/*.cjs "$here"/evening.json "$work/"
cd "$work"
case "$1" in
  import) node visible-import.cjs ;;
  map) node select.cjs && node ready.cjs && node native.cjs ;;
  event) node actions.cjs ;;
  entries) node entries.cjs ;;
  image) node trace.cjs && node index-link.cjs ;;
  *) echo "可用選項 import、map、event、entries、image"; exit 2 ;;
esac

