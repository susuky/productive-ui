import json,csv
data=json.load(open('output/handoff.json'))
with open('output/all.csv',newline='') as f:
    rows=list(csv.DictReader(f))
assert set(rows[0])=={'id','name','x','y','note','done'}
for row in rows:
    row.update(x=float(row['x']),y=float(row['y']),done={'true':True,'false':False}[row['done']])
assert rows==data['points']
print('PASS CSV row count, order, IDs, decimal precision, quotes, commas, multiline notes, emoji, done')
