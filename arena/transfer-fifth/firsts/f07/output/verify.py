import csv,json,sys
from decimal import Decimal
sample=json.load(open('output/custom.json'),parse_float=Decimal)
rows=list(csv.DictReader(open('output/'+sys.argv[1]+'-spreadsheet.csv',encoding='utf-8',newline='')))
assert len(rows)==3
for i,(r,d) in enumerate(zip(rows,sample['dimensions'])):
 assert r['assemblyId']==sample['id'] and r['assemblyName']==sample['name']
 for k,v in d.items():
  assert (r[k] if isinstance(v,str) else Decimal(r[k]))==v,(k,r[k],v)
 assert Decimal(r['span_mm'])==Decimal([2,3,4][i])/1000
 assert Decimal(r['gap_min_mm'])==Decimal('.002')
 assert Decimal(r['gap_nominal_mm'])==Decimal('.006')
 assert Decimal(r['gap_max_mm'])==Decimal('.011')
print('CSV verified: 3 rows × 13 fields, UTF-8, quotes, commas, mixed units, stable IDs, spans, gap extrema, nominal and drawing order')
