set -eu
export NODE_PATH=/home/nvidia/ping/productive-ui/node_modules
export URL=http://127.0.0.1:41508/productive-ui/apps/mend/
python3 -m http.server 41508 --directory site --bind 127.0.0.1 > "evidence/$1-http.log" 2>&1 &
pid=$!
trap 'kill "$pid" || true; wait "$pid" || true' EXIT
sleep .35
python3 guide/scripts/audit.py "$URL" --max-pages 20 --output "evidence/$1-audit.json" --markdown "evidence/$1-audit.md"
node "evidence/$1.cjs"
