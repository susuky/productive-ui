from pathlib import Path
import json,itertools,math,sys,re
from collections import defaultdict
import os
HERE=Path(__file__).resolve().parent
ROOT=Path(os.environ.get("PAPERFORM_EVIDENCE",str(HERE)))
BASE=HERE.parent.parent
def load(p):return json.loads(Path(p).read_text())
def dump(p,o):Path(p).write_text(json.dumps(o,indent=2,ensure_ascii=False)+'\n')
raw=load(BASE/'judging/label-project.json')
sample=load(BASE/'original/product/sample.json')
expected=load(BASE/'judging/expected.json')['label']
target=expected['finalProject']
def sub(a,b):return a[0]-b[0],a[1]-b[1]
def det(a,b):return a[0]*b[1]-a[1]*b[0]
def edges(poly):return zip(poly,poly[1:]+poly[:1])
def vertices(item):
 c=complex(item['x']+item['width']*.5,item['y']+item['height']*.5)
 ang=math.radians(item['rotation'])
 spin=complex(math.cos(ang),math.sin(ang))
 vec=[complex(i*item['width']/2,j*item['height']/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 return [(v.real,v.imag) for v in [c+z*spin for z in vec]]
def cliparea(a,b):
 # Intersect convex quadrilaterals from the complete set of enclosed corners and edge crossings.
 def inside(point,poly):return all(det(sub(q,p),sub(point,p))>=-1e-9 for p,q in edges(poly))
 pts=[v for v in a if inside(v,b)]+[v for v in b if inside(v,a)]
 for p,q in edges(a):
  for r,s in edges(b):
   d,e=sub(q,p),sub(s,r);den=det(d,e)
   if abs(den)<1e-12:continue
   t,u=det(sub(r,p),e)/den,det(sub(r,p),d)/den
   if 0<=t<=1 and 0<=u<=1:pts.append((p[0]+d[0]*t,p[1]+d[1]*t))
 if len(pts)<3:return 0.0
 cx,cy=[sum(c)/len(c) for c in zip(*pts)]
 pts.sort(key=lambda v:math.atan2(v[1]-cy,v[0]-cx))
 return abs(sum(det(a,b) for a,b in edges(pts)))/2
def geometry(project):
 ans={}
 for page in project['pages']:
  vs={s['id']:vertices(s) for s in page['stickers']}
  pairs={f'{i} / {j}':cliparea(vs[i],vs[j]) for i,j in itertools.combinations(vs,2)}
  rows={}
  for key,points in vs.items():
   inset=min(min(x,y,210-x,297-y) for x,y in points)
   rows[key]={'corners':points,'outside':inset<5-1e-7,'minimumInset':inset,'overlap':[other for other in vs if other!=key and cliparea(points,vs[other])>1e-7]}
  ans[page['id']]={'rows':rows,'areas_mm2':pairs}
 return ans
def canonical(value):
 d=value['project'] if 'project' in value else value
 return {k:d.get(k) for k in ['version','name','pages']}
def selection(d):
 loc=d.get('selection',d)
 return [loc.get('page'),loc.get('sticker')]
def diff(a,b,key=''):
 if isinstance(a,dict) and isinstance(b,dict):
  return [line for k in sorted(set(a)|set(b)) for line in (diff(a[k],b[k],key+'/'+str(k)) if k in a and k in b else [(key+'/'+str(k),str(a.get(k)),str(b.get(k)))])]
 if isinstance(a,(list,tuple)) and isinstance(b,(list,tuple)) and len(a)==len(b):return [l for i,(v,w) in enumerate(zip(a,b)) for l in diff(v,w,key+'/'+str(i))]
 if isinstance(a,(float,int)) and isinstance(b,(float,int)) and abs(a-b)<=1e-6:return []
 if a!=b:return [(key,str(a),str(b))]
 return []
def geometry_report(folder,sequence):
 obj={}
 for label,key in sequence.items():
  val=load(folder/(label+'.json')); g=geometry(canonical(val))
  differences=[]
  if key:
   for pid,table in g.items():
    for sid,row in table['rows'].items():differences.extend(diff({k:v for k,v in row.items() if k!='minimumInset'},expected[key][pid][sid],pid+'/'+sid))
  obj[label]={'input':label+'.json','geometry':g,'answer':key,'differences':differences}
 dump(folder/'geometry.json',obj)
 return obj

