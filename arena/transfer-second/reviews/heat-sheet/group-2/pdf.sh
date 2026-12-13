#!/bin/sh
set -eu
cd "$(dirname "$0")"
cd "${REVIEW_OUT:-.}"
mkdir -p print
for q in Q18 Q35 Q09 Q14; do
  pdftotext -layout "continue/$q.pdf" "print/$q.txt"
  pdftoppm -png -scale-to 920 "continue/$q.pdf" "print/$q"
done
