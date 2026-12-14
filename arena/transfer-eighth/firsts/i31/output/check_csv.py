import csv,json,sys
from pathlib import Path
prefix=sys.argv[1]
for size in (1440,390,320):
    files=Path(__file__).parent
    cues=json.loads((files/f"{prefix}-{size}-handoff.json").read_text())['cues']
    with (files/f"{prefix}-{size}-full.csv").open(newline="",encoding="utf-8-sig") as f:
        rows=list(csv.DictReader(f))
    assert rows==cues
    print('CSV',size,len(rows),'ordered records including multiline note, CJK, comma, quote and decimal labels')

