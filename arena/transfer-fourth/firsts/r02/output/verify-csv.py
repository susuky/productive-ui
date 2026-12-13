import csv,json
with open('output/round.csv',encoding='utf-8-sig',newline='') as f:
 r=csv.DictReader(f)
 assert r.fieldnames == ['id','name','x','y','note','done']
 rows=list(r)
 pts=json.load(open('output/handoff.json'))['points']
 assert len(rows)==len(pts)
 for p,row in zip(pts,rows):
  for k in ['id','name','note']: assert p[k]==row[k]
  for k in ['x','y']: assert p[k]==float(row[k])
  assert str(p['done']).lower()==row['done']
print('CSV parsed and every field matched',len(rows),'records')
