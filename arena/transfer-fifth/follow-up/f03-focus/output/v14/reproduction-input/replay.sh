#!/usr/bin/env bash
set -u
cd -- "$(dirname -- "$0")"
status=0
run_case() {
  node "check-$1.cjs" "$2" || status=2
}
run_case 02 hist,type,insert,paste
run_case 04 ime
run_case 05 docs,transfer,spin
run_case 06 multi
run_case 08 palette,layers
run_case 10 skiff,beacon,wave
run_case 12 touchshift
run_case 13 draw,props
run_case 14 shift
run_case 15 included
exit "$status"

