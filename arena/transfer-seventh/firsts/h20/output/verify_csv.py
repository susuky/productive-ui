import sys,csv,json
prefix='output/'+sys.argv[1]
with open(prefix+'-regions.csv',encoding='utf-8',newline='') as f, open(prefix+'-session.json') as jf:
 reader=csv.DictReader(f)
 cols=['id','label','startMs','endMs','note']
 assert reader.fieldnames==cols
 rows=list(reader)
 assert rows==[{k:str(r[k]) for k in cols} for r in json.load(jf)['regions']]
 print('CSV all',len(rows),'rows, exact 5 columns, multiline, comma, quotes and Zoë verified')
