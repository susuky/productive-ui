#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
# 在 prepare-replay 的新 review/group-3/ 目錄執行。保留初次主觀判斷。
node initial.cjs
node visual.cjs
python3 sheets.py initial received-first active select
node five.cjs
node desktop-replay.cjs
node touch.cjs
node upstream.cjs
python3 views.py
node sameid.cjs
node rows2.cjs
python3 source.py
python3 verify.py
python3 report.py
