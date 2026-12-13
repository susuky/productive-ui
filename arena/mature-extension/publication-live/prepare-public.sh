#!/usr/bin/env bash
set -eu
branch="${1:?public revision}";tmp="$A/cli-${branch:0:9}"
mkdir -p "$tmp/scripts"
git archive "$branch" arena/{domain-protocol.json,competitors.json,run.example.json} arena/{confirmation,third-cohort,fourth-cohort,transfer-cohort,transfer-second,transfer-third,transfer-fourth,mature-extension}/protocol.json arena/mature-extension/{inputs,judging} | tar xf - -C "$tmp"
cd "$tmp"
for source in scripts/arena-run.mjs arena/mature-extension/prepare-replay.py arena/mature-extension/inputs/editor-versions/TASK.md arena/mature-extension/judging/editor-versions/REVIEW.md;do
 curl -fsSL --max-time 50 -o "$source" -w 'HTTP %{http_code} %{url_effective}\n' "https://raw.githubusercontent.com/susuky/productive-ui/$branch/$source"
done
node scripts/arena-run.mjs prepare --task editor-versions --arm no-skill --id no-skill-editor-versions-1 --cohort editor-versions-local
p=.artifacts/arena/no-skill-editor-versions-1
cat "$p/run.json"
head -3 arena/mature-extension/judging/editor-versions/REVIEW.md
for f in input/app site;do
 echo "$f $(find "$p/candidate/$f" -type f|wc -l) files";find "$p/candidate/$f" -maxdepth 1 -type f |sort;grep 'Copyright' "$p/candidate/$f/LICENSE";done
grep 'input/app' "$p/candidate/TASK.md"
head -3 "$p/candidate/announcement.md"
python3 arena/mature-extension/prepare-replay.py --help
cp "$p/run.json" ./published-cli-run.json
cp "$p/candidate/TASK.md" ./published-brief.md
rm -rf -- .artifacts/arena/no-skill-editor-versions-1/candidate arena/mature-extension/inputs/editor-versions/app
