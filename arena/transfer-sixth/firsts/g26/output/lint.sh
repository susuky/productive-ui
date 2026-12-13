set -o pipefail
export CHROME_PATH="$PWD/output/chrome.sh"
export TMPDIR=output
node guide/scripts/shoot.mjs site/index.html --root site --size 1440x900,390x640,320x480 --no-sheet --out output/"$1" 2>&1 | tee output/"$1".txt
