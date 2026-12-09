#!/bin/sh
set -eu
product_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
product_port=${1:-26561}
exec python3 "$product_dir/server.py" --bind 0.0.0.0 --port "$product_port" --source "$product_dir/final-source" --data "$product_dir/runtime" --seed "$product_dir/final-native-work.json"
