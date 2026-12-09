
from pathlib import Path
import json,base64,sys
left=Path(sys.argv[1]);right=Path(sys.argv[2]);out=Path(sys.argv[3])
a=json.loads(left.read_text());b=json.loads(right.read_text());differences=[];leaf_count=0
def compare(x,y,path=''):
 global leaf_count
 if type(x)!=type(y):differences.append(path+': type');return
 if isinstance(x,dict):
  for key in sorted(set(x)|set(y)):
   if key not in x or key not in y:differences.append(path+'/'+key+': absent')
   else:compare(x[key],y[key],path+'/'+key)
 elif isinstance(x,list):
  if len(x)!=len(y):differences.append(path+': length')
  for i,(v,w) in enumerate(zip(x,y)):compare(v,w,path+'/'+str(i))
 else:
  leaf_count+=1
  if x!=y:differences.append(path)
compare(a,b)
original=Path('/home/nvidia/ping/productive-ui/evidence/v08/novice-evolution-329/inputs')
files=[]
for f in b['files']:
 data=base64.b64decode(f['data'].split(',',1)[1]);source=original/f['name']
 files.append({'id':f['id'],'name':f['name'],'nativeSize':f['size'],'downloadedBytes':len(data),'originalBytes':source.stat().st_size if source.exists() else None,'originalBytesEqual':source.exists() and source.read_bytes()==data})
report={'left':str(left),'right':str(right),'allNativeFieldsExact':not differences,'comparedScalarValues':leaf_count,'differences':differences,'orders':len(b['state']['orders']),'drafts':list(b['state']['drafts']),'files':files,'allOriginalBytesEqual':all(f['originalBytesEqual'] for f in files)}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
