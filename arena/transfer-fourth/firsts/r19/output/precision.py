import csv, json, sys, math
from decimal import Decimal as D
from pathlib import Path
prefix='output/'+sys.argv[1]
def read(path):
    with open(path,encoding='utf8',newline='') as stream:
        return list(csv.reader(stream))
standard=read('input/samples/standards.csv')
unknown=read('input/samples/unknowns.csv')
actual=read(prefix+'standards.csv')
standard[-1][-1]='false'
standard[3][3]='0.523456789123'
assert actual==standard
results=read(prefix+'results.csv')
assert results[0]==['id','label','response','concentration']
assert [r[0:3] for r in results[1:]]==unknown[1:]
points=[(D(r[2]),D(r[3])) for r in standard[1:] if r[4]=='true']
n=len(points)
sx,sy,sx2,sxy=[sum(q) for q in zip(*[(x,y,x*x,x*y) for x,y in points])]
m=(n*sxy-sx*sy)/(n*sx2-sx*sx)
b=(sy-m*sx)/n
print('Decimal normal equations',m,b)
for r in results[1:]:
    target=(D(r[2])-b)/m
    print(r[0],r[3],target)
    assert abs(target-D(r[3]))<D('1e-12')
    assert len(r[3].split('.')[1])>=6
assert read(prefix+'fresh.csv')==results
print('All export checks passed')
