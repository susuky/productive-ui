set -e
cd app
npm run build --offline >../output/"$1".log 2>&1 || { tail -55 ../output/"$1".log; exit 1; }
tail -8 ../output/"$1".log
ls dist/editor/extensions/node_modules/
