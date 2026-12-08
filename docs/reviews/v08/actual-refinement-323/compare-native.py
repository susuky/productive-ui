import json,zipfile,sys
from pathlib import Path

def differences(a,b,path=''):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(a.keys()|b.keys()):
   if k not in a or k not in b:out.append({'path':path+'/'+k,'before':a.get(k),'after':b.get(k),'missingBefore':k not in a,'missingAfter':k not in b})
   else:out+=differences(a[k],b[k],path+'/'+k)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  return sum((differences(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
 return [] if a==b else [{'path':path,'before':a,'after':b}]

def compare(left,right):
 a=zipfile.ZipFile(left);b=zipfile.ZipFile(right);x=json.loads(a.read('workspace.json'));y=json.loads(b.read('workspace.json'));result={'left':str(left),'right':str(right),'sections':{},'envelope':differences({k:x.get(k) for k in ['exported_at','sourceOrigins']},{k:y.get(k) for k in ['exported_at','sourceOrigins']}),'binaryEntries':[]}
 for k in sorted((x.keys()|y.keys())-{'exported_at','sourceOrigins'}):
  p,q=x.get(k),y.get(k)
  if isinstance(p,list) and isinstance(q,list) and all(isinstance(v,dict) and 'id' in v for v in p+q):
   pm={v['id']:v for v in p};qm={v['id']:v for v in q};result['sections'][k]={'beforeCount':len(p),'afterCount':len(q),'missing':sorted(pm.keys()-qm.keys()),'added':[qm[i] for i in sorted(qm.keys()-pm.keys())],'differences':sum((differences(pm[i],qm[i],'/'+i) for i in sorted(pm.keys()&qm.keys())),[])}
  else:result['sections'][k]={'differences':differences(p,q)}
 for n in a.namelist():
  if not n.endswith('/') and n!='workspace.json':result['binaryEntries'].append({'path':n,'beforeBytes':len(a.read(n)),'afterBytes':len(b.read(n)) if n in b.namelist() else None,'directBytesEqual':n in b.namelist() and a.read(n)==b.read(n)})
 result['addedEntries']=sorted(set(b.namelist())-set(a.namelist()))
 return result
if __name__=='__main__':
 r=compare(sys.argv[1],sys.argv[2]);Path(sys.argv[3]).write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps({'sections':{k:{'beforeCount':v.get('beforeCount'),'afterCount':v.get('afterCount'),'missing':v.get('missing'),'addedCount':len(v.get('added',[])),'differenceCount':len(v['differences'])} for k,v in r['sections'].items()},'unequalEntries':[v for v in r['binaryEntries'] if not v['directBytesEqual']],'originalAttachmentBytesEqual':all(v['directBytesEqual'] for v in r['binaryEntries'] if v['path'].startswith(('attachments/','capture-drafts/'))),'addedEntries':r['addedEntries']},ensure_ascii=False))
