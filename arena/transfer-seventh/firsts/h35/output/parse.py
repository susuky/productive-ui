import csv,json
for w in [1440,390,320]:
 base=f'output/final-saved-{w}'
 rows=list(csv.DictReader(open(base+'.csv',newline='')))
 data=json.load(open(base+'.json'))
 assert rows==[{k:str(r[k]) for k in ('id','label','startMs','endMs','note')} for r in data['regions']]
 print(w, len(rows),'CSV rows matched all five fields of downloaded JSON, including embedded LF and quotes')
