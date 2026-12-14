import csv,json,sys
prefix='output/'+sys.argv[1]+'-all.'
with open(prefix+'csv',newline='') as f: rows=list(csv.DictReader(f))
with open(prefix+'json') as f: records=json.load(f)['regions']
assert len(rows)==len(records)==5
for r,q in zip(rows,records):
    assert list(r)==['id','label','startMs','endMs','note']
    assert r=={k:str(q[k]) for k in r},(r,q)
print('All CSV rows match',rows)
