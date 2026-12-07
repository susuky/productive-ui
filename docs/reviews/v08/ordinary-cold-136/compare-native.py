import json,sys
from pathlib import Path

def differences(a,b,path='$'):
 out=[]
 if type(a)!=type(b): return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in a.keys()|b.keys():
   if k not in a or k not in b:out.append({'path':path+'.'+k,'before':a.get(k),'after':b.get(k),'missing':'before' if k not in a else 'after'})
   else:out+=differences(a[k],b[k],path+'.'+k)
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'.length','before':len(a),'after':len(b)})
  for i in range(min(len(a),len(b))):out+=differences(a[i],b[i],path+'['+str(i)+']')
  for i in range(min(len(a),len(b)),max(len(a),len(b))):out.append({'path':path+'['+str(i)+']','before':a[i] if i<len(a) else None,'after':b[i] if i<len(b) else None})
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out

if __name__=="__main__":
 a=json.loads(Path(sys.argv[1]).read_text())
 b=json.loads(Path(sys.argv[2]).read_text())
 print(json.dumps(differences(a,b),ensure_ascii=False,indent=2))
