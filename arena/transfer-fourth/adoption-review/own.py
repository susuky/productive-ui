from common import *
out=P(sys.argv[1]) if len(sys.argv)>1 else None
D={a: (out or H/n)/a for a,n in [('V02','second'),('V14','third'),('V16','second')]}
findings={}
def record(p,errors):
 findings[str(p.relative_to(out or H))]={'errors':errors}
 if errors:print(p,errors)
for a,d in D.items():
 if a=='V02':
  for n,state in [('corrected','correctS3'),('phone','excludedS5')]:
   s,u,_=states[state]
   for typ,r in [('standards',s),('results',u)]:
    p=d/(n+'-'+typ+'.csv');record(p,checkrows(rows(p),r,True))
  p=d/'work.json';x=read(p);record(p,checkrows(x['standards'],states['correctS3'][0])+checkrows(x['unknowns'],baseU))
 if a=='V14':
  for f,state,sel,query in [('imported','input','p011',''),('first','first','p011',''),('undo','input','p011',''),('undo-p009','first','p009','C109'),('work','first','p011',''),('phone','phone','p014','C114'),('original','phone','p014','C114')]:
   p=d/(f+'.json');x=read(p)
   undo=baseC['undo'] if f=='imported' else dict(id='p011',previous=dict(checkedIn=False,notes=baseC['attendees'][10]['notes'])) if f=='first' else None
   want=dict(baseC,attendees=crows(state),filters=dict(baseC['filters'],query=query),selectedId=sel,undo=undo)
   record(p,[k for k in set(x)|set(want) if k not in x or k not in want or x[k]!=want[k]])
  for f,state,idx in [('visible','first',[7,10,11]),('original','phone',[13])]:
   p=d/(f+'.csv');record(p,checkrows(rows(p),[crows(state)[i] for i in idx],True))
 if a=='V16':
  key=read(d/'seven.json')['points'][-1]['id']
  for f,state in [('imported','input'),('first','edit'),('seven','new'),('pre-reload','new'),('work','new'),('received','new'),('phone','phone'),('returned','phone')]:
   p=d/(f+'.json');x=read(p)
   v={'work':'pre-reload','received':'work','returned':'phone'}.get(f)
   ref=read(d/(v+'.json'))['view'] if v else baseM['view'] if f=='imported' else x['view']
   err=viewerr(x['view'],ref)
   want=dict(baseM,points=mrows(state,None if state in ['input','edit'] else key),selectedId=key if f=='seven' else 'stand-b',view=x['view'])
   record(p,[k for k in set(x)|set(want) if k not in x or k not in want or x[k]!=want[k]]+([] if isinstance(err,(int,float)) and err<=1 else [err]))
  for f,state in [('seven','new'),('returned','phone')]:
   p=d/(f+'.csv');record(p,checkrows(rows(p),mrows(state,key),True))
r=dict(checkedAt=now(),exactOLS={k:s[-1] for k,s in states.items()},downloads=findings)
write((out or H)/'own-downloads.json',r)
print(len(findings),sum(bool(v['errors']) for v in findings.values()))

