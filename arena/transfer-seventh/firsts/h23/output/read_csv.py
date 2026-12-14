import csv, json, sys
stem="output/"+sys.argv[1]
with open(stem+"-regions.csv",encoding="utf8",newline="") as f:
 reader=csv.DictReader(f)
 assert reader.fieldnames==["id","label","startMs","endMs","note"]
 records=list(reader)
data=json.load(open(stem+"-transfer.json"))
assert len(records)==len(data["regions"])==5
for r,v in zip(records,data['regions']):
 assert all(r[k]==str(v[k]) for k in reader.fieldnames)
 print(r)
print("PASS All fields exactly match all five regions, including newlines, quotes, Unicode.")
