from decimal import Decimal as D
import csv,json
with open('output/transfer.csv',encoding='utf8',newline='') as f: records=list(csv.DictReader(f))
a=json.load(open('output/transfer.json'),parse_float=D)
assert len(records)==len(a['dimensions'])==3
for r,d in zip(records,a['dimensions']):
 assert r['assemblyId']==a['id'] and r['assemblyName']==a['name']
 for k in ('id','name','unit'): assert r[k]==d[k]
 for k in ('direction','nominal','lower','upper'):assert D(r[k])==d[k]
 assert D(r['span_mm'])==(D(d['upper'])-D(d['lower']))/(1000 if d['unit']=='µm' else 1)
 assert [D(r[key]) for key in ['gap_nominal_mm','gap_min_mm','gap_max_mm']]==[D('-.035'),D('-.045'),D('.048')]
print('CSV parsed independently: all 13 columns × 3 rows agree including UTF-8, units, commas, quotes and repeats')
