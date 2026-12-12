#!/bin/bash
set -e
cd "$(dirname "$0")"
for f in "$@"; do
 pdfinfo "$f" > "${f%.pdf}.info"
 pdftotext -layout "$f" "${f%.pdf}.txt"
 pdftoppm -singlefile -scale-to 870 -png "$f" "${f%.pdf}-page"
done
