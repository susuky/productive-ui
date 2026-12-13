from common import *
import subprocess
from PIL import Image
dest=H/'contact';dest.mkdir(exist_ok=True)
def strings(z):
 if isinstance(z,str):yield z
 if isinstance(z,dict):
  for w in z.values():yield from strings(w)
 if isinstance(z,list):
  for w in z:yield from strings(w)
screens={};issues=[];proofs=Counter()
for t in tasks:
 cmp=read(B/t/'comparison.json')
 for g in cmp['groups']:
  n=g['group'];src=B/t/'review'/('group-'+str(n))
  vis=read(src/'visual-first.json');jud=read(src/'first-judgments.json')
  funcs=read(src/'functions.json')['products'];j=jud['groups'][0]
  names=[e['alias'] for e in g['entries']]
  assert j['visualOrder']==vis['visualOrder'] and datetime.fromisoformat(vis['judgedAt'])<datetime.fromisoformat(jud['judgedAt'])
  assert all(sorted(sum(j[k+'Order'],[]))==sorted(names) and j[k+'Reason'] for k in ['visual','ease','overall'])
  assert all(len(funcs[a]['checks'])==12 for a in names)
  for a in names:
   ev=list(strings(vis['evidence']));r=[x for x in strings(funcs[a]['checks'][9]['evidence']) if x.endswith('received-first.png')]
   if t==tasks[0] and n==1:r=[f'numbers/{a}/{w}x{h}/10-received-first.png' for w,h in cmp['viewports'][1:]]
   for ch in funcs[a]['checks']:
    for x in strings(ch['evidence']):
     proofs[P(x).suffix]+=1
     if not (src/x).exists():issues.append([t,n,a,x])
   frames={}
   for w,h in cmp['viewports']:
    key=f'{w}x{h}'
    for kind in (['initial','active','received-first'] if w!=1440 else ['initial','active']):
     m=[x for x in (r if kind=='received-first' else ev) if a in x and key in x and x.endswith(kind+'.png')]
     if not m:print('missing',a,key,kind);continue
     p=src/m[0]
     with Image.open(p) as im:assert im.size==(w,h),p
     frames[key+'/'+kind]=str(p.relative_to(B))
   screens[a]=dict(task=t,group=n,visualAt=vis['judgedAt'],otherAt=jud['judgedAt'],frames=frames)
  print(t,n,names,flush=True)
  for typ,keys,geom,columns in [
   ('desk',['1440x900/'+k for k in ('initial','active')],'380x238+2+2',4),
   ('small',['320x480/'+k for k in ('initial','active','received-first')],'260x390+2+2',4),
   ('other',[f'{w}x{h}/'+k for w,h in cmp['viewports'][1:4] for k in ('initial','active','received-first')],'113x178+1+1',12)]:
   paths=[str(B/screens[a]['frames'][k]) for k in keys for a in names if k in screens[a]['frames']]
   subprocess.run(['montage',*paths,'-tile',str(columns)+'x','-geometry',geom,'-background','#ddd','-quality','88',str(dest/(t+'-'+str(n)+'-'+typ+'.jpg'))],check=True)
print('total',sum(len(s['frames']) for s in screens.values()),proofs,'missing',len(issues),issues[:5])
write(H/'screen-sources.json',dict(savedAt=now(),sources=screens,proofLinks=proofs,missing=issues))

