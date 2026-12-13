#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
dest=$(mktemp -d "$PWD/replay-XXXXXXXX")
printf '%s\n' "$dest"
for script in harness.cjs ui.cjs menu.cjs preview.cjs visual.cjs flow.cjs gesture.cjs corners.cjs cases.cjs recovery.cjs five.cjs five-desktop.cjs contact.py independent.py pdf-inspect-initial.py print-check.py; do
    sed "s@'\.\./\.\.'@'../../..'@g; s@'\.\./\.\./original/@'../../../original/@g" "$script" > "$dest/$script"
done
cd "$dest"
if [[ "$#" -gt 0 && "$1" == "--smoke" ]]; then
    node preview.cjs
    exit 0
fi
node visual.cjs visual
node flow.cjs session
node gesture.cjs touch
node corners.cjs
node cases.cjs cases
node five.cjs five
node five-desktop.cjs five-recheck Q02
node recovery.cjs recovery
python3 independent.py
python3 pdf-inspect-initial.py
python3 print-check.py

