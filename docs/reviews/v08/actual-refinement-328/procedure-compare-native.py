from pathlib import Path
import json,zipfile,sys,collections
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/actual-refinement-328'
def differences(a,b,p=''):
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  d=[]
  for k in sorted(set(a)|set(b)):
   if k not in a:d.append({'path':p+'/'+k,'added':b[k]})
   elif k not in b:d.append({'path':p+'/'+k,'removed':a[k]})
   else:d+=differences(a[k],b[k],p+'/'+k)
  return d
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':p,'before':a,'after':b}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,p+'/'+str(i))]
 return [] if a==b else [{'path':p,'before':a,'after':b}]
def normalize_owner(v,owner):
 if isinstance(v,str):return v.replace(owner,'<import-owner>')
 if isinstance(v,list):return [normalize_owner(x,owner)for x in v]
 if isinstance(v,dict):return {normalize_owner(k,owner):normalize_owner(x,owner)for k,x in v.items()}
 return v
def atlas(p):
 b=Path(p).read_bytes();pos=len(b'TRAINING-ATLAS-BACKUP\n');n=int.from_bytes(b[pos:pos+4],'little');pos+=4;m=json.loads(b[pos:pos+n]);pos+=n;blobs={};records=[]
 for en in m['entries']:
  chunks=[]
  for chunk in en['chunks']:
   pos+=32;n=int.from_bytes(b[pos:pos+4],'little');pos+=4;chunks.append(b[pos:pos+n]);pos+=n
  data=b''.join(chunks)
  if en['type']=='records':records=[json.loads(line)for line in data.splitlines()]
  else:blobs[en['id']]={'name':en['name'],'bytes':data,'mimeType':en.get('mimeType')}
 h=records[0]['value'];return {'header':h,'records':{x['value']['id']:x['value']for x in records[1:]},'blobs':blobs,'bytes':len(b)}
def compare_atlas(p,q):
 a,b=atlas(p),atlas(q);oa,ob=a['header']['ownerId'],b['header']['ownerId'];rec=[]
 for key,x in a['records'].items():
  y=b['records'].get(key);ds=differences(normalize_owner(x,oa),normalize_owner(y,ob),key) if y else [{'missing':key}]
  rec.append({'id':key,'kind':x['kind'],'equalAfterOwnerRemap':not ds,'differences':ds})
 media=[]
 for key,x in a['blobs'].items():
  y=b['blobs'].get(key);media.append({'id':key,'name':x['name'],'beforeBytes':len(x['bytes']),'afterBytes':len(y['bytes']) if y else None,'directBytesEqual':bool(y and x['bytes']==y['bytes'])})
 return {'method':'All record fields recursively compared. Only import account identity is remapped. Original media bytes compared directly. No digest is calculated.','before':str(p),'after':str(q),'counts':{'before':len(a['records']),'after':len(b['records'])},'beforeKinds':dict(collections.Counter(x['kind']for x in a['records'].values())),'afterKinds':dict(collections.Counter(x['kind']for x in b['records'].values())),'records':rec,'addedRecords':[v for key,v in b['records'].items()if key not in a['records']],'headerDifferences':differences(normalize_owner(a['header'],oa),normalize_owner(b['header'],ob)),'media':media}
def kanso(p):
 z=zipfile.ZipFile(p);return z,json.loads(z.read('workspace.json'))
def compare_kanso(p,q):
 za,a=kanso(p);zb,b=kanso(q);sections={}
 for key in a:
  if key in ['exported_at','sourceOrigins']:continue
  va,vb=a[key],b.get(key)
  if isinstance(va,list)and all(isinstance(x,dict)and'id'in x for x in va):
   mb={x['id']:x for x in vb};items=[]
   for x in va:
    y=mb.get(x['id']);xx=dict(x);yy=dict(y)if y else None
    if key=='attachments'and y:xx.pop('path',None);yy.pop('path',None)
    ds=differences(xx,yy,x['id']);items.append({'id':x['id'],'equal':not ds,'differences':ds})
   sections[key]={'beforeCount':len(va),'afterCount':len(vb),'items':items,'added':[x for x in vb if x['id']not in {x['id']for x in va}]}
  elif isinstance(va,list)and key=='aliases':
   removed=[x for x in va if x not in vb];sections[key]={'beforeCount':len(va),'afterCount':len(vb),'removed':removed,'added':[x for x in vb if x not in va]}
  else:sections[key]={'equal':va==vb,'differences':differences(va,vb,key)}
 bins=[]
 for prefix in ['documents/','versions/','capture-drafts/']:
  for name in za.namelist():
   if name.startswith(prefix):bins.append({'name':name,'beforeBytes':len(za.read(name)),'afterBytes':len(zb.read(name))if name in zb.namelist()else None,'directBytesEqual':name in zb.namelist()and za.read(name)==zb.read(name)})
 ma={x['id']:x for x in b['attachments']}
 for x in a['attachments']:
  y=ma.get(x['id']);old=za.read('attachments/'+x['path']);new=zb.read('attachments/'+y['path'])if y else None;bins.append({'attachmentId':x['id'],'name':x['name'],'beforeBytes':len(old),'afterBytes':len(new)if new else None,'directBytesEqual':old==new})
 return {'method':'Every business section and all original fields compared. Export time/origin reported separately. Attachment storage filenames map by preserved attachment ID. Full CRDT, versions, draft and original bytes compared directly.','before':str(p),'after':str(q),'transport':{'exported_at':[a.get('exported_at'),b.get('exported_at')],'sourceOrigins':[a.get('sourceOrigins'),b.get('sourceOrigins')]},'sections':sections,'binary':bins}
if __name__=='__main__':
 product,before,after,label=sys.argv[1:];r=compare_atlas(before,after)if product=='atlas'else compare_kanso(before,after);out=OUT/(label+'.json');out.write_text(json.dumps(r,ensure_ascii=False,indent=2));print(str(out))
 if product=='atlas':print(json.dumps({'counts':r['counts'],'beforeKinds':r['beforeKinds'],'afterKinds':r['afterKinds'],'recordDifferences':[x for x in r['records']if not x['equalAfterOwnerRemap']],'headerDifferences':r['headerDifferences'],'media':r['media']},ensure_ascii=False))
 else:print(json.dumps({'sections':{k:{key:val for key,val in v.items()if key not in ['items','added']}|({'changed':[x for x in v['items']if not x['equal']]}if'items'in v else {})for k,v in r['sections'].items()},'binaryCount':len(r['binary']),'binaryDifferences':[x for x in r['binary']if not x['directBytesEqual']]},ensure_ascii=False))