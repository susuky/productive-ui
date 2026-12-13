#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir workspace
for task in clearance-stack meter-intervals svg-palettes; do
    python3 ../prepare-replay.py "$task" --output "workspace/$task"
done
mkdir -p workspace/counter/firsts
cd workspace/counter
cp ../../../{protocol.json,recompute.py,identity-reveal.json} .
for file in ../../../firsts/*/delivery.json; do
    dst="firsts/$(basename "$(dirname "$file")")"
    mkdir -p "$dst"
    cp "$file" "$dst"
done
for task in clearance-stack meter-intervals svg-palettes; do
    mkdir -p "reviews/$task"
    for group in 1 2 3; do
        mkdir "reviews/$task/group-$group"
        cp "../$task/review/group-$group"/{visual,rankings,results}.json "reviews/$task/group-$group/"
    done
done
