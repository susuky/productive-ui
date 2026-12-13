import csv,json
from pathlib import Path
with open('output/records.csv',encoding='utf-8',newline='') as f:
  rows=list(csv.reader(f))
expect=json.loads(Path('output/round-b.json').read_text())['points']
assert rows[0]==['id','name','x','y','note','done']
assert len(rows)==len(expect)+1
for row,p in zip(rows[1:],expect):
  assert row==[str(p[col]) if col!='done' else str(p[col]).lower() for col in rows[0]],(row,p)
print('PASS CSV all rows, exact Unicode, commas, quotes, line breaks and numeric strings',len(expect))
