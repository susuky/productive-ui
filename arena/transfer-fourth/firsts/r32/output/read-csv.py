import csv,json
with open('output/records.csv',encoding='utf-8',newline='') as f:
 r=csv.DictReader(f)
 assert r.fieldnames==['id','name','x','y','note','done']
 rows = [dict(**{k:row[k] for k in ('id','name','note')},x=float(row['x']),y=float(row['y']),done=json.loads(row['done'])) for row in r]
assert rows==json.load(open('output/handoff.json'))['points']
print('PASS independent CSV parse matches JSON points',len(rows))
