set -euo pipefail
RUN=$1
shift
for W in "$@"; do
  cat host.cjs "$RUN.cjs" | RUN="$RUN" W="$W" node
done
