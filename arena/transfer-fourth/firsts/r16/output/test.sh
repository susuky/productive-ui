#!/bin/bash
set -eu
node output/details.cjs > output/details.log
node output/flows.cjs > output/flows.log
python3 output/verify_csv.py > output/verify_csv.log
node output/inspect.cjs > output/layout-log.txt
cat output/details.log output/flows.log output/verify_csv.log
tail -19 output/layout-log.txt
date -u
