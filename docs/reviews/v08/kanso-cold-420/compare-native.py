from pathlib import Path
import sys,json,zipfile
root=Path(__file__).resolve().parents[4]
left=Path(sys.argv[1]);right=Path(sys.argv[2]);output=Path(sys.argv[3])
a=zipfile.ZipFile(left);b=zipfile.ZipFile(right)
x=json.loads(a.read('workspace.json'));y=json.loads(b.read('workspace.json'))
diffs=[]
def compare(v,w,p):
 if type(v)!=type(w): diffs.append({'path':p,'before':v,'after':w});return
 if isinstance(v,dict):
  for k in v:
   if k not in w:diffs.append({'path':p+'.'+k,'missing':True,'before':v[k]})
   else:compare(v[k],w[k],p+'.'+k)
  for k in w.keys()-v.keys():diffs.append({'path':p+'.'+k,'added':True,'after':w[k]})
 elif isinstance(v,list):
  if v and all(isinstance(i,dict) and 'id' in i for i in v) and all(isinstance(i,dict) and 'id' in i for i in w):
   vm={i['id']:i for i in v};wm={i['id']:i for i in w}
   for k,item in vm.items():
    if k not in wm:diffs.append({'path':p+'['+k+']','missing':True,'before':item})
    else:compare(item,wm[k],p+'['+k+']')
   for k in wm.keys()-vm.keys():diffs.append({'path':p+'['+k+']','added':True,'after':wm[k]})
  else:
   for i in range(min(len(v),len(w))):compare(v[i],w[i],p+'['+str(i)+']')
   for i in range(len(w),len(v)):diffs.append({'path':p+'['+str(i)+']','missing':True,'before':v[i]})
   for i in range(len(v),len(w)):diffs.append({'path':p+'['+str(i)+']','added':True,'after':w[i]})
 elif v!=w:diffs.append({'path':p,'before':v,'after':w})
compare(x,y,'workspace')
binary=[]
for n in a.namelist():
 if n=='workspace.json' or n.endswith('/'):continue
 av=a.read(n);bv=b.read(n) if n in b.namelist() else None
 binary.append({'path':n,'originalBytes':len(av),'receivedBytes':len(bv) if bv is not None else None,'equalBytes':av==bv})
recordCounts={k:{'before':len(v),'after':len(y.get(k,[]))} for k,v in x.items() if isinstance(v,list)}
summary={'left':str(left),'right':str(right),'recordCounts':recordCounts,'nativeDifferenceCount':len(diffs),'missingNativePaths':[d['path'] for d in diffs if d.get('missing')],'addedNativePaths':[d['path'] for d in diffs if d.get('added')],'changedNativePaths':[d['path'] for d in diffs if not d.get('added') and not d.get('missing')],'byteComparisons':len(binary),'equalByteFiles':sum(t['equalBytes'] for t in binary),'changedByteFiles':[t for t in binary if not t['equalBytes']]}
output.write_text(json.dumps({'summary':summary,'nativeDifferences':diffs,'allByteComparisons':binary},ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False))
