import csv,json
a=json.load(open("output/handoff.json"))
with open("output/all.csv",newline="",encoding="utf8") as f:
    rows=list(csv.reader(f))
head=["id","name","x","y","note","done"]
assert rows[0]==head
assert rows[1:]==[[str(p[k]) if k!='done' else str(p[k]).lower() for k in head] for p in a['points']]
print("CSV exact",len(rows)-1,"rows")
