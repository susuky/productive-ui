import csv,json
from pathlib import Path
rows = json.loads(Path('output/handoff.json').read_text())['points']
with Path('output/round.csv').open(newline='',encoding='utf-8') as f:
    data=csv.DictReader(f)
    assert data.fieldnames==['id','name','x','y','note','done']
    records=list(data)
assert len(records)==len(rows)
for row,ref in zip(records,rows):
    assert row['done'] in ('true','false')
    row.update(done=row['done']=='true',x=float(row['x']),y=float(row['y']))
    assert row==ref
print('PASS Python csv.DictReader matches all',len(rows),'points in exact order, all columns and original multiline text')
