set -eu
phase="${1:-after}"
python3 -m http.server 19406 --directory site --bind 127.0.0.1 > "checks/$phase-http.log" 2>&1 &
server=$!
trap 'kill "$server"' EXIT
sleep 0.35
url=http://127.0.0.1:19406/productive-ui/apps/fairshare/
python3 guide/scripts/audit.py "$url" --max-pages 1 --timeout 8 --output "checks/$phase-audit.json" --markdown "checks/$phase-audit.md"
cat "checks/$phase-audit.md"
for ext in csv json; do
 case $ext in
 csv) file=split.csv; phrase='"Total","40.50","13.87","12.88","13.75"';;
 json) file=sample.json; phrase='"shares": [2, 1, 0]';;
 esac
 python3 guide/scripts/evidence.py "$url" --claim 'Jo $13.87' --source "$file" --evidence "$phrase" > "checks/$phase-evidence-$ext.json" || test "$phase" = before
 cat "checks/$phase-evidence-$ext.json"
done
if test "$phase" = after; then
 python3 guide/scripts/evidence.py "$url" --claim 'an $8 discount saves them $5 and $3' --source table-fee.csv --evidence '"Total","32.00","20.00","12.00"' > checks/after-evidence-fee-csv.json
 python3 guide/scripts/evidence.py "$url" --claim 'an $8 discount saves them $5 and $3' --source table-fee.json --evidence '"name": "Table fee"' > checks/after-evidence-fee-json.json
fi
node checks/replay.cjs "$phase" "$url"
if test "$phase" = after; then python3 checks/totals.py; fi
