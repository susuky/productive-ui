set -eo pipefail
node --check site/app.js
node output/end-to-end.cjs final | tee output/final-e2e.log
node output/keys.cjs | tee output/final-keys.log
node output/gestures.cjs final | tee output/final-gestures.log
node guide/scripts/shoot.mjs site/index.html --root site --size desktop,390x640,320x480 --out output/final-review --no-sheet 2>&1 | tee output/final-review.log
