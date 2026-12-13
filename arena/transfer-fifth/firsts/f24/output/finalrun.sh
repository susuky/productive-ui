set -e
cd app
npm run build --offline > ../output/build5.log 2>&1
test -f dist/editor/extensions/node_modules/browser-fs-access/dist/index.modern.js
node_modules/.bin/standard src/editor/components/{sePalette,seText,seFlyingButton}.js src/editor/panels/{Bottom,Top}Panel.js packages/svgcanvas/core/{event,elem-get-set,undo,touch}.js src/editor/extensions/ext-opensave/ext-opensave.js > ../output/final-lint.log 2>&1 &
lint=$!
npm exec --offline -- vitest run --maxWorkers=3 > ../output/final-unit.log 2>&1 &
unit=$!
cd ..
node output/neighbors.mjs > output/final-neighbors.log 2>&1 & n=$!
node output/audit.mjs > output/final-audit.log 2>&1 & a=$!
node output/journey.mjs > output/final-journey.log 2>&1 & j=$!
set +e
for job in $lint $unit $n $a $j; do wait $job;echo return $?;done
cat output/final-lint.log
tail -7 output/final-unit.log
grep -E 'PASS|failed|mode |error' output/final-neighbors.log
cat output/final-audit.log
cat output/final-journey.log
date -u
