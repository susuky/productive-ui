from pathlib import Path
import json,struct
def read_native(path):
 data=Path(path).read_bytes(); magic=b'TRAINING-ATLAS-BACKUP\n'; assert data.startswith(magic)
 offset=len(magic); size=struct.unpack_from('<I',data,offset)[0];offset+=4
 envelope=json.loads(data[offset:offset+size]);offset+=size;records=[]
 while offset<len(data):
  offset+=32
  size=struct.unpack_from('<I',data,offset)[0];offset+=4
  payload=data[offset:offset+size];offset+=size
  records.extend(json.loads(line) for line in payload.decode().splitlines() if line.strip())
 return envelope,records
def differences(a,b,path=''):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   p=path+'/'+str(k)
   if k not in a or k not in b:out.append({'path':p,'before':a.get(k),'after':b.get(k),'missing':'before' if k not in a else 'after'})
   else:out.extend(differences(a[k],b[k],p))
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,path+'/'+str(i))]
 return [] if a==b else [{'path':path,'before':a,'after':b}]
if __name__=='__main__':
 import sys
 env,records=read_native(sys.argv[1]);out=Path(sys.argv[2]);out.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'records':len([r for r in records if r['type']=='record']),'envelope':env},ensure_ascii=False))
