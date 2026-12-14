import csv,json
with open("output/field-notes.json",encoding="utf-8") as f:
    data=json.load(f)
with open("output/field-notes.csv",encoding="utf-8",newline="") as f:
    rows=list(csv.reader(f))
assert rows[0]==["id","label","startMs","endMs","note"]
assert len(rows)==len(data["regions"])+1
for row,r in zip(rows[1:],data["regions"]):
    assert row==[str(r[k]) for k in rows[0]]
print("CSV header and all rows matched the session, including commas, quotes, newlines, and Unicode.")
