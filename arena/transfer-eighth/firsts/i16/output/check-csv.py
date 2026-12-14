import sys,csv,json
base='output/'+sys.argv[1]+'-handoff'
with open(base+'.json') as f: show=json.load(f)
with open(base+'.csv',newline='') as f:
 t=csv.DictReader(f)
 assert t.fieldnames==['id','scene','department','number','trigger','action','note']
 rows=list(t)
assert rows==show['cues'] and len(rows)==24
print('Python CSV reader confirms all 7 columns, 24 rows, full order and values including embedded quotes, commas and newlines.')
