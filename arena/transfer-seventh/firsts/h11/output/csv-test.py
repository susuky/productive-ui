import csv,json
with open('output/exported.csv',encoding='utf-8',newline='') as f:
 reader=csv.DictReader(f)
 rows=list(reader)
 assert reader.fieldnames==['id','label','startMs','endMs','note']
with open('output/exported.json',encoding='utf-8') as f:
 data=json.load(f)
assert len(rows)==5
assert rows==[{k:str(r[k]) for k in reader.fieldnames} for r in data['regions']]
print('All five CSV rows equal JSON fields including embedded newlines, commas, UTF-8 and double quotes.')

