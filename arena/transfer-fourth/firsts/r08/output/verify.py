import csv,json,math
from decimal import Decimal as D
from pathlib import Path
def rows(path):
 with open(path,'r',encoding='utf-8',newline='') as f:
  return list(csv.reader(f))
s=rows('input/samples/standards.csv')
u=rows('input/samples/unknowns.csv')
s[3][3]='0.543216789123'
s[6][-1]='false'
assert rows('output/standards.csv')==s
r=rows('output/results.csv')
assert r[0]==['id','label','response','concentration']
assert [v[:-1] for v in r]==u
assert all(len(d[-1].split('.')[-1])>=6 for d in r[1:])
a=[v for v in s[1:] if v[4]=='true']
x=[D(v[2]) for v in a]; y=[D(v[3]) for v in a]; n=D(len(a))
m=(n*sum(i*j for i,j in zip(x,y))-sum(x)*sum(y))/(n*sum(i*i for i in x)-sum(x)**2)
b=(sum(y)-m*sum(x))/n
for row in r[1:]:
 expected=(D(row[2])-b)/m
 assert abs(D(row[3])-expected) < D('0.000000000001')
 print(row[0],expected,'exported',row[3])
print('Rows, order, identifiers, original decimal strings, quotes, comma and embedded newline preserved.')
for a in json.load(open('output/final-ui.json')):
 if isinstance(a,dict):print(a['viewport'],len(a['findings']))
