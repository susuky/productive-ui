set -eu
export CHROME_PATH="$PWD/output/chrome"
export TMPDIR=/proc/self/cwd/output
node guide/scripts/shoot.mjs site/index.html --root site --size 1440x900,390x640,320x480 --out "output/$1"
