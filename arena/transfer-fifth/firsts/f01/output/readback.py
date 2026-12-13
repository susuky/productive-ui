from pathlib import Path
import json,csv,decimal
d=decimal.Decimal
with open('output/sheet.csv',encoding='utf-8',newline='') as f:
    rows=list(csv.DictReader(f))
a=json.load(open('output/exported.json'),parse_float=d)
assert len(rows)==len(a['dimensions'])
for i,(r,p) in enumerate(zip(rows,a['dimensions'])):
    for k in ['name','unit','id']:assert r[k]==p[k]
    for k in ['direction','nominal','lower','upper']:assert d(r[k])==p[k]
    assert r['assemblyId']==a['id'] and r['assemblyName']==a['name']
    assert d(r['span_mm'])==[d('.008'),d('.013'),d(0)][i]
    assert d(r['gap_min_mm'])==d('-.007') and d(r['gap_max_mm'])==d('.014') and d(r['gap_nominal_mm'])==0
assert json.load(open('output/original.json'))==json.load(open('input/cover.json'))
print('CSV verified against all JSON rows; exact spans, UTF-8 names, quotation and gap columns. Original JSON equals input.')
