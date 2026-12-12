#!/bin/bash
set -e
cd "$(dirname "$0")"
mkdir -p reader
D="$(pwd)"
echo "Separate LibreOffice Calc profile, UTF-8, comma, double quotes"
libreoffice -env:UserInstallation="file://$D/reader/office" --headless --infilter='Text - txt - csv (StarCalc):44,34,76,1,,0,false,true' --convert-to pdf --outdir "$D/reader" bill3-percent.csv bill3-sunday.csv
bash render.sh reader/bill3-percent.pdf reader/bill3-sunday.pdf
cat reader/bill3-percent.txt reader/bill3-sunday.txt
rm -rf "$D/reader/office"
