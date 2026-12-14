from pathlib import Path
from math import sin,cos,radians,atan2,hypot
from itertools import combinations
from copy import deepcopy
import re,json
base=Path(__file__).resolve().parent
host=base.parent.parent
def read(f):return json.loads(Path(f).read_text())
def save(f,j):Path(f).write_text(json.dumps(j,ensure_ascii=False,indent=2))
given=read(host/'judging/label-project.json')
solution=read(host/'judging/expected.json')['label']
final=solution['finalProject']
sample=read(host/'original/product/sample.json')
aliases=['Y29','Y23','Y12','Y03']
widths=['1440','390','320']
def modified(d,i,j,**kw):
 r=deepcopy(d);r['pages'][i]['stickers'][j].update(kw);return r
def same(x,y):
 if isinstance(x,(float,int)) and isinstance(y,(float,int)):return abs(x-y)<=1e-6
 if type(x)!=type(y):return False
 if isinstance(x,dict):return x.keys()==y.keys() and all(same(x[k],y[k]) for k in x)
 if isinstance(x,list):return len(x)==len(y) and all(same(i,j) for i,j in zip(x,y))
 return x==y
def native(d):return {k:v for k,v in d.items() if k not in ('view','selection')}
def sheet(d):return d.get('view',d.get('selection'))
def polygon(s):
 a=radians(s['rotation']);u=complex(cos(a),sin(a))
 w,h=s['width']/2,s['height']/2
 centre=complex(s['x']+w,s['y']+h)
 return [centre+u*complex(x,y) for x,y in [(-w,-h),(w,-h),(w,h),(-w,h)]]
def edges(t):return list(zip(t,t[1:]+t[:1]))
def cross(u,v):return (u.conjugate()*v).imag
def fn_inside(z,p):return all(cross(b-a,z-a)>=-1e-10 for a,b in edges(p))
def intersect(l,r):
 # 交集為兩邊落入對方的頂點及每一對線段的交點。依極角排成凸多邊形。
 points=[v for v in l if fn_inside(v,r)]+[v for v in r if fn_inside(v,l)]
 for a,b in edges(l):
  for c,d in edges(r):
   u,v=b-a,d-c;t=cross(u,v)
   if abs(t)<1e-12:continue
   q=cross(c-a,v)/t;s=cross(c-a,u)/t
   if -1e-10<=q<=1+1e-10 and -1e-10<=s<=1+1e-10:points.append(a+q*u)
 if len(points)<3:return 0
 mid=sum(points)/len(points);ring=sorted([z-mid for z in points],key=lambda z:atan2(z.imag,z.real))
 return abs(sum(cross(a,b) for a,b in edges(ring)))/2
def geom(project):
 result={}
 for page in project['pages']:
  pts={s['id']:polygon(s) for s in page['stickers']}
  areas={a+' / '+b:intersect(pts[a],pts[b]) for a,b in combinations(pts,2)}
  out={}
  for key,poly in pts.items():
   out[key]={'corners':[[z.real,z.imag] for z in poly],'outside':any(min(z.real-5,z.imag-5,205-z.real,292-z.imag)<-1e-7 for z in poly),'overlap':[k for k,p in pts.items() if k!=key and intersect(poly,p)>1e-7]}
  result[page['id']]={'items':out,'areasMM2':areas,'flags':[key for key,s in out.items() if s['outside'] or s['overlap']]}
 return result
def oracle(g):return {k:v['items'] for k,v in g.items()}
if __name__=='__main__':
 for k,d in [('original',given),('afterMove',modified(given,0,1,x=90)),('afterShape',final),('afterY85',modified(final,0,3,y=85)),('afterX72',modified(final,0,3,x=72))]:
  g=geom(d); print(k,same(oracle(g),solution[k]),g['night-front']['flags'],{k:v for k,v in g['night-front']['areasMM2'].items() if v>1e-9 or 'touch-a / touch-b'==k})
