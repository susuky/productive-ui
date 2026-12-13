#!/usr/bin/env bash
set -eu
p="$A/replay-session"
proof="$A/replay"
mkdir "$proof"
python3 arena/mature-extension/prepare-replay.py editor-versions --output "$p"
cp "$p/comparison.json" "$proof/"
python3 - "$p" <<'PY'
from pathlib import Path as P
import json,sys
r=P(sys.argv[1])
for g in json.loads((r/'comparison.json').read_text())['groups']:
 for item in g['entries']:
  print('Group',g['group'],item['alias'],item['state'], (r/item['entry']).is_file(), 'files',len([p for p in (r/item['alias']).rglob('*') if p.is_file()]))
for f in ['TASK.md','REVIEW.md','original/announcement.md','original/app/index.html','original/app/LICENSE','checks.json','review-data.json','review-fixture.json']:
 print(f,(r/f).is_file())
print('Total',sum(1 for p in r.rglob('*') if p.is_file()))
PY
for i in 1 2 3;do
 d="$p/review/group-$i"
 test -e "$d/review.md";test -e "$d/visual-first.json";test -e "$d/first-judgments.json";test -e "$d/functions.json"
 if test -e "$d/replay.sh";then bash -n "$d/replay.sh";fi
 (cd "$d"; grep -h -e '^node ' -e '^python3 ' -e '^bash ' review.md replay.sh 2>/dev/null|sort -u|while read -r program script arguments;do if test "$script" = "-";then echo "group-$i inline program: $program - $arguments";elif test -f "$script";then echo "group-$i command: $program $script $arguments";else echo "group-$i missing: $script";fi;done)
done
du -sh "$p"
node -e 'process.chdir(process.argv[1]); const m=require("node:module").createRequire(process.cwd()+"/base.cjs"); console.log("playwright",m.resolve("playwright"),"fixture",m("../../review-fixture.json").versions.length,"viewports",m("../../review.json").viewports)' "$p/review/group-2"
rm -rf -- "$p"
