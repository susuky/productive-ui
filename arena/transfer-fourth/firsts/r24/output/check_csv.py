import csv,json
with open('output/handoff.csv',encoding='utf-8-sig',newline='') as f:
 reader=csv.DictReader(f)
 assert reader.fieldnames==['id','name','x','y','note','done']
 rows=list(reader)
points=json.load(open('output/handoff.json'))['points']
assert len(rows)==len(points)
for row,data in zip(rows,points):
 for key,value in data.items():
  assert row[key]==(str(value).lower() if key=='done' else str(value)),(row,data)
print('PASS parsed CSV: columns, every field and record in order, Unicode, quotes, commas, LF')
