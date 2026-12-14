import json,re,math
from pathlib import Path
from xml.etree import ElementTree as XML
def read(f):return json.load(open(f))
def val(z,k='width'):return float(next(q for q in z['items'] if q.get('id')=='silt').get(k,0))
def norm(t,k):
 s,u=re.fullmatch(r'([-0-9.]+)(.*)',t).groups()
 return float(s)*{'':1,'px':1,'pt':96/72,'pc':16,'in':96,'mm':96/25.4,'cm':96/2.54,'%':(210 if k in ('y','height') else 224)/100}[u]
def geometry():
 result=[];errs=[]
 for w in (1440,390,320):
  for label in ('dims','limits','round'):
   stem=f'geometry/{label}{w}';d=read(stem+'.json');steps=d['steps']
   for j,z in enumerate(steps):
    if not z.get('extra'):continue
    x=z['extra'];f,t,k=x['f'],x['t'],x['k'];pre=steps[j-2];a={'rect_rx':'rx'}.get(f,f.split('_')[-1]);before=val(pre,a)
    expected=norm(t,a);inc=5 if a=='opacity' else 1
    if a=='rx':lo,hi=0,1000
    elif a=='opacity':lo,hi=0,100
    elif a in ('width','height'):lo,hi=1,math.inf
    else:lo,hi=-math.inf,math.inf
    if k in ('ArrowUp','up') and expected+inc<=hi:expected+=inc
    if k in ('ArrowDown','down') and expected-inc>=lo:expected-=inc
    if a=='opacity':expected/=100
    if k=='Escape' or a in ('width','height','rx','opacity') and expected<0 or a=='opacity' and expected>1:expected=before
    changed=int(expected!=before);file=stem+'-%02d.svg'%x['i']
    ref='fresh/'+label+('%02d'%x['i'])+'-'+str(w)+'.json'
    if x['i']==16 and label=='limits':ref='restored/zero-'+str(w)+'.json'
    r=read(ref);opened=r['steps'][0]
    saved=XML.parse(file).find(".//*[@id='silt']");export=float(saved.get(a,0));actual=val(z,a);delta=z['h'][0]-pre['h'][0]
    reason=[]
    if abs(actual-expected)>1e-8:reason.append('actual')
    if delta!=changed:reason.append('history size')
    if changed:
     undo,redo=steps[j+1:j+3]
     if abs(val(undo,a)-before)>1e-8 or undo['h'][0]!=pre['h'][0]:reason.append('undo')
     if abs(val(redo,a)-expected)>1e-8 or redo['h'][0]!=z['h'][0]:reason.append('redo')
    if abs(export-expected)>(.005000001 if a!='opacity' else 1e-8):reason.append('saved')
    if abs(val(opened,a)-export)>1e-8:reason.append('reopened')
    if a=='rx' and (val(z,'ry')!=actual or float(saved.get('ry',0))!=export or val(opened,'ry')!=export):reason.append('ry')
    if x['how']=='paste' and not any(e[1]=='paste' and e[2] and e[3]==f for e in d['events'][pre['event']:z['event']]):reason.append('paste')
    if reason:errs.append((file,reason,before,expected,actual,export,val(opened,a)))
    result.append(dict(file=file,reopen=ref,step=z['n'],operation=x,previous=before,expected=expected,actual=actual,history=delta,undo=val(undo,a) if changed else None,redo=val(redo,a) if changed else None,saved=export,reopened=val(opened,a),discrepancy=reason))
  for name,n in [('radius',2.45*96/25.4),('px',8.25)]:
   file=f'add/base{w}-{name}.svg';src=f'add/base{w}.json';s=read(src);z=next(z for z in s['steps']if z['n']==name)
   rname=f'fresh/base{name}-{w}.json';re=read(rname)['steps'][0]
   actual=val(z,'rx');saved=float(XML.parse(file).find(".//*[@id='silt']").get('rx'))
   if abs(n-actual)>1e-8 or abs(saved-n)>.005000001 or saved!=val(re,'rx'):errs.append((name,w,n,actual,saved,val(re,'rx')))
   result.append(dict(file=file,reopen=rname,step=name,expected=n,actual=actual,saved=saved,reopened=val(re,'rx')))
 print('calculations',len(result),'errors',errs)
 Path('calculated.json').write_text(json.dumps({'cases':result,'errors':errs},indent=1))
geometry()

