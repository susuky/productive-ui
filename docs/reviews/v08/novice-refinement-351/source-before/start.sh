#!/bin/sh
set -eu
product_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
product_port=${1:-26680}
product_data=${2:-"$product_dir/runtime"}
product_seed=${3:-"$product_dir/final-native-work.json"}
exec python3 "$product_dir/server.py" --bind 0.0.0.0 --port "$product_port" --source "$product_dir/final-source" --data "$product_data" --seed "$product_seed"
