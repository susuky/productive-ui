import csv,json,math
from pathlib import Path
def rows(path):
 with open(path,encoding='utf-8',newline='') as f:
  return list(csv.reader(f))
standards=rows('input/samples/standards.csv')
unknowns=rows('input/samples/unknowns.csv')
for variant in ['initial','excluded','edited']:
 if variant=='excluded':
  standards[-1][-1]='false'
 if variant=='edited':
  standards[3][3]='0.55555555555'
  unknowns[2][2]='0.77777777'
 if variant!='initial':
  assert rows('output/'+variant+'.csv')==standards
 results=rows('output/'+variant+'-results.csv')
 assert results[0]==['id','label','response','concentration']
 assert [r[:3] for r in results]==unknowns
 used=[(float(x),float(y)) for _,_,x,y,included in standards[1:] if included=='true']
 n=len(used)
 sx=sum(x for x,y in used)
 sy=sum(y for x,y in used)
 m=(n*sum(x*y for x,y in used)-sx*sy)/(n*sum(x*x for x,y in used)-sx*sx)
 b=(sy-m*sx)/n
 for _,_,y,c in results[1:]:
  assert len(c.split('.')[1])>=6
  assert math.isclose((float(y)-b)/m,float(c),abs_tol=1e-10,rel_tol=1e-12)
 print('PASS',variant,'CSV headers, order, exact labels/IDs, measured values, concentration precision, independent OLS')
work=json.loads(Path('output/work.json').read_text())
assert work['standards'][2]['original']=='0.50'
assert work['standards'][2]['response']=='0.55555555555'
assert not work['standards'][-1]['included']
assert work['unknowns'][1]['response']=='0.77777777'
assert math.isclose(work['analysis']['slope'],m,abs_tol=1e-12)
assert math.isclose(work['analysis']['intercept'],b,abs_tol=1e-12)
assert rows('output/custom.csv')[3][1]=='Q, "1"\r\nT'
assert rows('output/custom-results.csv')[1][1]=='U, "#1"\r\nX'
print('PASS work file and quoted CRLFs inside imported CSV labels preserved')
