from decimal import Decimal as D, ROUND_HALF_UP
import json,csv,io
from pathlib import Path
get=lambda p:json.loads(Path('checks/'+p+'.json').read_text())
a,b,r=get('before'),get('after'),get('results')
assert a['csv']==b['csv']
assert a['canonical']==b['canonical']
assert get('backup')['bill']==get('download')
assert not r['errors']
for v in r['views']:
 for mode in ('normal','large'):assert v[mode]['doc']==v['width']
def validate(text):
 rows=list(csv.reader(io.StringIO(text.lstrip('\ufeff'))))
 amounts=[[D(d) for d in row[2:]] for row in rows[1:]]
 for values in amounts:assert values[0]==sum(values[1:])
 for col in zip(*amounts):
  assert sum(col[:-3])==col[-3]
  assert col[-3]+col[-2]==col[-1]
 return rows,amounts
for t in [a['csv'],b['csv'],Path('checks/manual.csv').read_text(),Path('checks/download.csv').read_text()]:
 rows,n=validate(t)
 print(rows[1][0],len(n),'rows, 4 columns reconciled',n[-1])
assert r['guideTable'][1:]==[[x[1],*x[3:],x[2]] for x in rows[1:]]
assert (n[-3][0]*D('0.1')).quantize(D('.01'),rounding=ROUND_HALF_UP)==-n[-2][0]
print('Guide rows equal CSV, half-cent discount and restored JSON agree. No document overflow for',len(r['views']),'viewport/page combinations at both text sizes.')
