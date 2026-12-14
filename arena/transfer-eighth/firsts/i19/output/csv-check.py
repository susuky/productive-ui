from pathlib import Path
import csv, json, sys
dest=Path("output")/sys.argv[1]
for width in (1440,390,320):
    data=json.loads((dest/f'{width}.json').read_text())
    with (dest/f'{width}.csv').open(encoding='utf-8-sig',newline='') as fh:
        rows=list(csv.DictReader(fh))
    assert rows==data['cues']
    print(width,len(rows),'ordered CSV rows equal all JSON cue fields, ID, department, number, Unicode and quoted multiline notes')

