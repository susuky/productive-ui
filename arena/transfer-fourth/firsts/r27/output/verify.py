from pathlib import Path
from csv import DictReader
from decimal import Decimal as D,getcontext
import json
getcontext().prec=42
work=json.loads(Path('output/work.json').read_text())
def read(file):
    with open(file,encoding='utf-8',newline='') as f:return list(DictReader(f))
s,u=read('output/s.csv'),read('output/u.csv')
s0,u0=read('input/samples/standards.csv'),read('input/samples/unknowns.csv')
for part,src,table in [(s,s0,'standards'),(u,u0,'unknowns')]:
    assert len(part)==len(src)==len(work[table])
    for a,b,c in zip(part,src,work[table]):
        assert a['id']==b['id']==c['id'] and a['label']==b['label']==c['label']
        assert a['response']==c['response']
        if part==s:
            assert a['concentration']==b['concentration'] and a['included']==str(c['included']).lower()
ss=[r for r in s if r['included']=='true']
N=D(len(ss))
x=[D(r['concentration']) for r in ss]
y=[D(r['response']) for r in ss]
m=(N*sum(a*b for a,b in zip(x,y))-sum(x)*sum(y))/(N*sum(a*a for a in x)-sum(x)**2)
b=(sum(y)-m*sum(x))/N
for a in u:
    v=(D(a['response'])-b)/m
    assert abs(v-D(a['concentration']))<D('1e-12')
    assert len(a['concentration'].split('.')[1])>=6
    print(a['id'],a['concentration'],repr(a['label']))
print('CSV data, labels, precision match 42-digit independent decimal calculation.')
