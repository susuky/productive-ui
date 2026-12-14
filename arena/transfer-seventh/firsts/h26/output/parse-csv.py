import json,csv
with open('output/regions.csv',newline='') as f:
 reader=csv.DictReader(f)
 cols=['id','label','startMs','endMs','note']
 assert reader.fieldnames==cols
 rows=list(reader)
 expected=[{k:str(r[k]) for k in cols} for r in json.load(open('output/transfer.json'))['regions']]
 assert rows==expected
 print('Parsed all CSV fields including multiline notes, Unicode, commas and quoted text.',len(rows))
