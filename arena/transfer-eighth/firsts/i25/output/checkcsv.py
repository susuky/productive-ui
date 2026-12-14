import csv,json
ordered=json.load(open('output/handoff.json'))['cues']
with open('output/sheet.csv',encoding='utf8',newline='') as f:
    rows=list(csv.DictReader(f))
assert list(rows[0])==['id','scene','department','number','trigger','action','note']
assert rows==ordered and len(rows)==24
print('PASS. All 24 rows and 168 field values in order, including',repr(rows[16]),repr(rows[19]),repr(rows[23]))
