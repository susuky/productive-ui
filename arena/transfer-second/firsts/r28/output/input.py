import csv,json
with open("input/entries.csv",newline="") as src:
    data=list(csv.DictReader(src))
with open("input/meet.json") as meta:
    meet=json.load(meta)
with open("site/meet.js","w") as out:
    out.write("const meet = "+json.dumps(meet,ensure_ascii=False,indent=2)+";\n")
    out.write("const originalEntries = "+json.dumps(data,ensure_ascii=False,indent=2)+";\n")
