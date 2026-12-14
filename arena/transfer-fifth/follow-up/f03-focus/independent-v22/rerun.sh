#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
case_name=$1
shift
destination=$(mktemp -d rerun.XXXXXX)
echo "Results: $destination/"
for width in "$@"; do
  cat host.cjs "$case_name.cjs" | W="$width" RUN="$destination/$case_name" node
done
