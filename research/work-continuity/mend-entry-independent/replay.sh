set -euo pipefail
cd "$(dirname "$0")"
out="$(mktemp -d ./replay-XXXXXX)"
printf 'Results in %s\n' "$out"
for step in data1 interaction1 rawtouch2 after3 timing4 details5
do
  node "$step.cjs" "$out/$step" >"$out/$step.log" 2>&1
  grep -E '^END |^ISSUE ' "$out/$step.log"
done
rmdir profile 2>/dev/null || true

