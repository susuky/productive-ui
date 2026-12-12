#!/usr/bin/env bash
# 在 review/ 執行。重播會另建結果目錄，保留首次觀察。
set -eu
cd "$(dirname "$0")"
result="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$result"
echo "$result"
RUN="$result/main" node flow.cjs
RUN="$result/guide" ONLY=U02,U05,U07 node guide.cjs
INPUT="$result/guide" RUN="$result/practice" WIDTH=320 ONLY=U02,U05,U07 node practice.cjs
INPUT="$result/main" RUN="$result/filter" WIDTH=320 node filter.cjs
OUT="$result/verification.json" python3 compare.py "$result/main" "$result/guide" "$result/practice"
WEB_OUT="$result/web-recheck.json" python3 sources.py
DOC_OUT="$result/exact-links.json" python3 documentation.py
echo "$result"
