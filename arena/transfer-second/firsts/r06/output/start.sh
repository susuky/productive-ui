set -e
python3 -m http.server 38606 --bind 127.0.0.1 --directory site >output/server.log 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
node output/"$1"
