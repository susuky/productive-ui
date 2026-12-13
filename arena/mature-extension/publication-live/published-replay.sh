#!/usr/bin/env bash
set -eu
revision="$1"; proof="$A/new-replay";stage="$A/new-replay/prepared"; root="$A/new-replay/retrieved"
mkdir -p "$root"
curl -fsSL --max-time 60 -w '%{http_code} %{url_effective}\n' -o "$root/prepare-replay.py" "https://raw.githubusercontent.com/susuky/productive-ui/$revision/arena/mature-extension/prepare-replay.py"
for piece in protocol.json identity-reveal.json inputs judging firsts reviews; do ln -s "$PWD/arena/mature-extension/$piece" "$root/$piece";done
python3 "$root/prepare-replay.py" editor-versions --output "$stage"
cp "$stage/comparison.json" "$proof/comparison.json"
python3 - "$stage" <<'PY'
from pathlib import Path as P
import json,sys
s=P(sys.argv[1]);q=json.loads((s/'comparison.json').read_text())
for g in q['groups']:
 print(g['group'],[(a['alias'],a['state'],(s/a['entry']).is_file()) for a in g['entries']])
print('Staged',sum(p.is_file() for p in s.rglob('*')))
PY
(cd "$stage/review/group-2"
 mv matched preserved-matched
 node matched.cjs 0
 find matched -name '*.png'|sort
)
mv "$stage/review/group-2/matched" "$proof/desktop-only"
rm -rf -- "$stage"
for piece in protocol.json identity-reveal.json inputs judging firsts reviews; do unlink "$root/$piece";done
