import csv,json
with open('output/transfer.json',encoding='utf-8') as f:
    session=json.load(f)
with open('output/regions.csv',encoding='utf-8',newline='') as f:
    reader=csv.DictReader(f)
    rows=list(reader)
    assert reader.fieldnames==['id','label','startMs','endMs','note']
assert rows==[{k:str(r[k]) for k in reader.fieldnames} for r in session['regions']]
print('PASS all',len(rows),'CSV records in order. Active filter:',session['workspace']['filter'])
for r in rows:
    print(r)
