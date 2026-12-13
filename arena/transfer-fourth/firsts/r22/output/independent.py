import csv, json
from decimal import Decimal as D
from pathlib import Path
from copy import deepcopy
def load(s):
 with Path(s).open(newline='',encoding='utf-8') as f:return list(csv.DictReader(f))
base=load('input/samples/standards.csv')
unknown=load('input/samples/unknowns.csv')
def verify(s,u,path):
 result=load(path)
 assert list(result[0])==['id','label','response','concentration']
 assert len(u)==len(result)
 active=[r for r in s if r['included']=='true']
 n=len(active)
 xs=[D(i['concentration']) for i in active];ys=[D(i['response']) for i in active]
 slope=(n*sum(x*y for x,y in zip(xs,ys))-sum(xs)*sum(ys))/(n*sum(x*x for x in xs)-sum(xs)**2)
 intercept=(sum(ys)-slope*sum(xs))/n
 for r,q in zip(result,u):
  v=r.pop('concentration')
  assert r==q
  assert len(v.split('.')[1])>=6
  assert abs(D(v)-(D(q['response'])-intercept)/slope)<D('1e-11')
 print('Decimal fit:',path,slope,intercept,'verified',len(u),'complete records')
verify(base,unknown,'output/original.csv')
s=deepcopy(base);s[1]['response']='0.31000123';s[5]['response']='1.1423678911';s[5]['included']='false'
u=deepcopy(unknown);u[1]['response']='0.7123456789'
verify(s,u,'output/edited-results.csv')
for file in ['edited-standards','reimport']:
 export=load('output/'+file+'.csv')
 assert list(export[0])==['id','label','concentration','response','included']
 assert export==s
 print(file,'all records equal',repr(export[-1]['label']))
for name,standards,unknowns in [('edited',s,u),('resumed',base,unknown)]:
 work=json.loads(Path('output/'+name+'.json').read_text())
 assert len(work['standards'])==len(standards)
 assert len(work['unknowns'])==len(unknowns)
 for i,(r,q) in enumerate(zip(work['standards'],standards)):
  assert r['included']==(q['included']=='true' and not (i==5 and name=='resumed'))
  for k in ['id','label','concentration','response']:assert r[k]==q[k]
 for r,q in zip(work['unknowns'],unknowns):
  for k in q:assert r[k]==q[k]
 print(name,'work file standards and unknowns passed')
