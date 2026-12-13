import csv,decimal,json
from pathlib import Path
D=decimal.Decimal
decimal.getcontext().prec=42
def read(path,cols):
 with open(path, newline='', encoding='utf-8') as file:
  rows=csv.DictReader(file)
  assert rows.fieldnames==cols.split(','), (path,rows.fieldnames)
  return list(rows)
stdcols='id,label,concentration,response,included'
resultcols='id,label,response,concentration'
for prefix in ['initial','excluded','changed']:
 std=read('input/samples/standards.csv',stdcols)
 sam=read('input/samples/unknowns.csv','id,label,response')
 out=read(f'output/{prefix}-results.csv',resultcols)
 if prefix!='initial': std[5]['included']='false'
 if prefix=='changed':
  std[2]['response']='0.5034567891234567'
  sam[1]['response']='0.72'
  work=json.loads(Path('output/work.json').read_text())
  assert work['unknowns']==sam
  assert [{**s,'included':s['included']=='true'} for s in std]==work['standards']
 if prefix!='initial':
  assert std==read('output/'+prefix+'-standards.csv',stdcols)
 assert len(out)==len(sam)
 xy=[(D(r['concentration']),D(r['response'])) for r in std if r['included']=='true']
 n=len(xy)
 sx,sy=sum(x for x,y in xy),sum(y for x,y in xy)
 slope=(n*sum(x*y for x,y in xy)-sx*sy)/(n*sum(x*x for x,y in xy)-sx*sx)
 offset=(sy-slope*sx)/n
 for supplied,actual in zip(sam,out):
  conc=actual.pop('concentration')
  assert supplied==actual
  assert len(conc.split('.')[1])>=6
  expected=(D(supplied['response'])-offset)/slope
  assert abs(D(conc)-expected)<D('1e-12')
 print('PASS',prefix,'CSV IDs, labels, embedded newlines, order, measurements, decimal precision, regression',slope,offset)
