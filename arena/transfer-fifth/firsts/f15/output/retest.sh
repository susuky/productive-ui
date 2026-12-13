set -o pipefail
cd app
node_modules/.bin/standard src/editor/components/sePalette.js src/editor/panels/BottomPanel.js src/editor/panels/TopPanel.js src/editor/panels/LeftPanel.js src/editor/components/seFlyingButton.js src/editor/Editor.js packages/svgcanvas/core/touch.js src/editor/extensions/ext-opensave/ext-opensave.js >../output/lint-final.log 2>&1
echo lint:$?
cat ../output/lint-final.log
cd ..
CHROME_PATH="$PWD/output/chrome.sh" node guide/scripts/shoot.mjs app/dist/editor/index.html --root app/dist/editor --size 1280x800,390x640,320x480 --out output/guide-check >output/shoot-final.log 2>&1
echo shoot:$?
tail -10 output/shoot-final.log
