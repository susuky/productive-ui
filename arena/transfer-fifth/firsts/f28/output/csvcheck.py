import csv,json,sys
from decimal import Decimal as D
base='output/'+sys.argv[1]+'-ms-12'
with open(base+'.json',encoding='utf-8') as f:a=json.load(f,parse_float=D)
with open(base+'.csv',encoding='utf-8',newline='') as f:
 rows=list(csv.DictReader(f))
assert len(rows)==len(a['dimensions'])==3
assert list(rows[0])=='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'.split(',')
for row,d in zip(rows,a['dimensions']):
 assert row['assemblyName']==a['name'] and row['assemblyId']==a['id']
 for k in ('id','name','unit'):assert d[k]==row[k]
 for k in ('nominal','lower','upper','direction'):assert d[k]==D(row[k])
 assert D(row['span_mm'])==(D(d['upper'])-D(d['lower']))/(1000 if d['unit']=='µm' else 1)
 assert [D(row['gap_'+k+'_mm']) for k in ['nominal','min','max']]==[D('0.003'),D('-0.039'),D('0.038')]
print('PASS',len(rows),'CSV rows × 13 fields, exact numeric and text roundtrip, per-row spans, all gap columns')
