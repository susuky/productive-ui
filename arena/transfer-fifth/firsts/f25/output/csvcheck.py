import csv,json,itertools
from decimal import Decimal as D
from pathlib import Path
import sys
for fname in ['original','quotes']:
 prefix=Path('output/'+sys.argv[1]+'-'+fname)
 source=json.loads(prefix.with_suffix('.json').read_text(),parse_float=D)
 data=list(csv.DictReader(prefix.with_suffix('.csv').open(encoding='utf-8',newline='')))
 rows=source['dimensions']
 assert len(data)==len(rows)
 lengths=[]
 nominal=0
 for i,(d,r) in enumerate(zip(data,rows)):
  assert d['assemblyId']==source['id'] and d['assemblyName']==source['name']
  for k in ['id','name','unit']:assert d[k]==r[k]
  for k in ['direction','nominal','lower','upper']:assert D(d[k])==D(r[k])
  f=D('1') if r['unit']=='mm' else D('.001')
  lengths.append([f*r['direction']*(r['nominal']+r[k]) for k in ['lower','upper']])
  assert D(d['span_mm'])==f*(r['upper']-r['lower'])
  nominal+=f*r['nominal']*r['direction']
 possibilities=list(map(sum,itertools.product(*lengths)))
 for d in data:
  assert [D(d[k]) for k in ['gap_min_mm','gap_nominal_mm','gap_max_mm']]==[min(possibilities),nominal,max(possibilities)]
 print(fname,len(rows),'rows',len(possibilities),'corners',min(possibilities),nominal,max(possibilities),'complete CSV passed')
