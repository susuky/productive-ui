#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
target="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$target"
node visual-run.cjs "$target/visual" | tee "$target/visual.log"
node host.cjs "$target/host-key" original/product | tee "$target/original.log"
bash run-products.sh "$target/" Y34 Y28 Y22 Y14
node extras.cjs "$target/extras" "$target/host-key" "$target/core" original/product Y34 Y28 Y22 Y14 | tee "$target/extra.log"
node upstream-share.cjs "$target/adjacent" | tee "$target/archive.log"
node navigation.cjs "$target/navigation" "$target/core" | tee "$target/navigation.log"
python readers.py "$target"/host-key/* "$target"/core/* "$target"/adjacent/* | tee "$target/readback.log"
python extras-reader.py "$target/extras"
printf 'Replay written under %s\n' "$target"
