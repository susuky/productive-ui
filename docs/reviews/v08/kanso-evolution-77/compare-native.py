from pathlib import Path
import json,zipfile
EV=Path('evidence/v08/kanso-evolution-77')
def diff(a,b,p='$'):
 out=[]
 if type(a)!=type(b):
  return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in sorted(a.keys()|b.keys()):
   if k not in a:out.append({'path':p+'.'+k,'added':b[k]})
   elif k not in b:out.append({'path':p+'.'+k,'removed':a[k]})
   else:out.extend(diff(a[k],b[k],p+'.'+k))
 elif isinstance(a,list):
  if all(isinstance(x,dict) and 'id' in x for x in a+b) and a+b:
   aa={x['id']:x for x in a};bb={x['id']:x for x in b}
   out.extend(diff(aa,bb,p))
   if set(aa)==set(bb) and list(aa)!=list(bb):out.append({'path':p+'.order','before':list(aa),'after':list(bb)})
  else:
   for i in range(max(len(a),len(b))):
    if i>=len(a):out.append({'path':p+'['+str(i)+']','added':b[i]})
    elif i>=len(b):out.append({'path':p+'['+str(i)+']','removed':a[i]})
    else:out.extend(diff(a[i],b[i],p+'['+str(i)+']'))
 elif a!=b:out.append({'path':p,'before':a,'after':b})
 return out
def compare(a,b,out):
 za,zb=zipfile.ZipFile(a),zipfile.ZipFile(b)
 aa,bb=set(za.namelist()),set(zb.namelist())
 ja,jb=json.loads(za.read('workspace.json')),json.loads(zb.read('workspace.json'))
 result={'source':str(a),'actual':str(b),'source_entries':za.namelist(),'actual_entries':zb.namelist(),'missing_entries':sorted(aa-bb),'added_entries':sorted(bb-aa),'workspace_differences':diff(ja,jb),'entry_comparisons':[]}
 for name in sorted(aa&bb):
  x,y=za.read(name),zb.read(name)
  result['entry_comparisons'].append({'entry':name,'source_length':len(x),'actual_length':len(y),'complete_bytes_equal':x==y})
 Path(out).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print(json.dumps({'comparison':str(out),'missing':result['missing_entries'],'added':result['added_entries'],'difference_paths':[item['path'] for item in result['workspace_differences']],'entry_equality':result['entry_comparisons']},ensure_ascii=False,indent=2))
 return result
if __name__=='__main__':
 import sys
 compare(EV/sys.argv[1],EV/sys.argv[2],EV/sys.argv[3])
