import csv, json, sys
from pathlib import Path
folder=Path(sys.argv[1])
saved=json.loads((folder/'fixture.json').read_text())
received=json.loads((folder/'meter-log.json').read_text())
assert received == saved
names={m['id']:m['name'] for m in saved['meters']}
with (folder/'meter-log.csv').open(encoding='utf-8',newline='') as f:
    rows=list(csv.reader(f))
assert rows[0]==['meterId','meterName','readingId','at','kWh','note']
assert rows[1:]==[[r['meterId'],names[r['meterId']],r['id'],r['at'],format(r['kWh'],'.3f'),r['note']] for r in saved['readings']]
print('PASS complete downloaded JSON and all values of six columns in',len(rows)-1,'CSV rows')
