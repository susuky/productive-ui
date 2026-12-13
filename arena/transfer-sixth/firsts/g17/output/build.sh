set -e
{
  sed '/^\/\/ Project each rotated/,$d' input/product/app.js
  cat output/geometry.js output/ui.js
  sed -n '/^function download(/,/^async function start()/ { /^async function start()/!p; }' input/product/app.js
  cat output/start.js
} >site/app.js
node --check site/app.js
