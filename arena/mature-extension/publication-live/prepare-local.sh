#!/usr/bin/env bash
set -eu
cd "$A"
export A="$PWD"
cd ../../../..
branch=b494d48d0b3c3243d63edf5fcf32ddfdd556c9ac
tmp="$A/cli-local"
mkdir "$tmp"
git archive "$branch" scripts/arena-run.mjs arena/{domain-protocol.json,competitors.json,run.example.json} arena/{confirmation,third-cohort,fourth-cohort,transfer-cohort,transfer-second,transfer-third,transfer-fourth,mature-extension}/protocol.json arena/mature-extension/{inputs,judging} | tar xf - -C "$tmp"
cd "$tmp"
node scripts/arena-run.mjs prepare --task editor-versions --arm no-skill --id no-skill-editor-versions-1 --cohort editor-versions-local
p=.artifacts/arena/no-skill-editor-versions-1
cat "$p/run.json"
find "$p/candidate" -maxdepth 2 -type f |sort
head -3 arena/mature-extension/judging/editor-versions/REVIEW.md
du -sh "$p/candidate"
printf 'Total file count '
find "$p/candidate" -type f|wc -l
for f in candidate/app/index.html candidate/input/app/index.html candidate/site/index.html; do if test -e "$p/$f"; then echo "$f exists"; else echo "$f absent"; fi;done
grep 'input/app' "$p/candidate/TASK.md"
