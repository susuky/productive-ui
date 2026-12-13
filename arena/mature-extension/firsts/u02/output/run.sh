#!/bin/bash
set -o pipefail
mkdir -p output/tmp
TMPDIR=/proc/self/cwd/output/tmp node output/check.cjs "$1" 2>&1 | tee "output/$1.log"
