#!/usr/bin/env bash
set -eu -o pipefail
cd -- "$(dirname -- "$0")"
fresh=$(mktemp -d "$PWD/replay-XXXXXXXX")
printf 'Replay directory %s\n' "$fresh"
cp -- *.cjs verify.py "$fresh/"
cd -- "$fresh"
sed -i "s@'../../@'../../../@g; s@'../..'@'../../..'@g" base.cjs verify.py
cp operate.cjs operate-corrected.cjs
cp flow.cjs flow-corrected.cjs
cp operate-exact.cjs operate.cjs
node inspect.cjs
node visual.cjs visual | tee visual.log
cp operate-corrected.cjs operate.cjs
node visual.cjs visual-fix 'Q04-390' | tee visual-fix.log
node inspect-menu.cjs
cp flow-first.cjs flow.cjs
node continue.cjs continue | tee continue.log
cp flow-corrected.cjs flow.cjs
node continue.cjs continue-fix 'Q07-1440' | tee continue-fix.log
node test.cjs tests | tee tests.log
node test2.cjs tests2 | tee tests2.log
node open-svg.cjs $(find continue continue-fix tests -name '*.svg' | sed 's/\.svg$//')
node revisit.cjs revisit | tee revisit.log
node geometry.cjs focus | tee focus.log
node warning.cjs
python3 verify.py | tee verified.log
