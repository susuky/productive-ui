import csv,json
from pathlib import Path
folder = Path(__file__).parent
sheet = json.loads((folder/'handoff.json').read_text())
with (folder/'full-sheet.csv').open(encoding='utf-8-sig',newline='') as file:
    reader=csv.DictReader(file)
    assert reader.fieldnames==['id','scene','department','number','trigger','action','note']
    lines=list(reader)
    assert lines == sheet['cues'] and len(lines) == 24
    print('Parsed full CSV and matched all fields and order in 24 JSON cues, including multiline, commas, quotes, accents, Chinese')
