import json,zipfile
from pathlib import Path
def differences(a,b,path=''):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b,'change':'type-or-value'}]
 if isinstance(a,dict):
  for k in a:
   if k not in b:out.append({'path':path+'/'+k,'before':a[k],'change':'missing'})
   else:out.extend(differences(a[k],b[k],path+'/'+k))
  for k in b:
   if k not in a:out.append({'path':path+'/'+k,'after':b[k],'change':'added'})
 elif isinstance(a,list):
  key=None
  for choice in ['id','key']:
   if a and all(isinstance(v,dict) and choice in v for v in a+b):key=choice;break
  if key:
   bb={str(v[key]):v for v in b};aa={str(v[key]):v for v in a}
   for k,v in aa.items():
    if k in bb:out.extend(differences(v,bb[k],path+'/'+k))
    else:out.append({'path':path+'/'+k,'before':v,'change':'missing'})
   for k,v in bb.items():
    if k not in aa:out.append({'path':path+'/'+k,'after':v,'change':'added'})
  elif a!=b:out.append({'path':path,'before':a,'after':b,'change':'value'})
 elif a!=b:out.append({'path':path,'before':a,'after':b,'change':'value'})
 return out
def compare_native(before,after,outpath):
 with zipfile.ZipFile(before)as a,zipfile.ZipFile(after)as b:
  av=json.loads(a.read('workspace.json'));bv=json.loads(b.read('workspace.json'))
  diff=differences(av,bv)
  members=[]
  for name in a.namelist():
   if name=='workspace.json':continue
   present=name in b.namelist()
   members.append({'member':name,'present':present,'before_size':len(a.read(name)),'after_size':len(b.read(name)) if present else None,'bytes_equal':present and a.read(name)==b.read(name)})
  out={'before':str(before),'after':str(after),'counts':{'before':{k:len(v)for k,v in av.items()if isinstance(v,list)},'after':{k:len(v)for k,v in bv.items()if isinstance(v,list)}},'all_value_differences':diff,'original_members':members}
  Path(outpath).write_text(json.dumps(out,ensure_ascii=False,indent=2))
  return out
