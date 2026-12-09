import json,zipfile,sys,pathlib,collections
def read(p):
 z=zipfile.ZipFile(p)
 return z,json.loads(z.read('workspace.json'))
def differences(a,b,p=''):
 if type(a)!=type(b): return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  r=[]
  for k in sorted(set(a)|set(b)):
   if k not in a or k not in b:r.append({'path':p+'/'+k,'before':a.get(k),'after':b.get(k),'missing':'before' if k not in a else 'after'})
   else:r+=differences(a[k],b[k],p+'/'+k)
  return r
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':p,'before':a,'after':b}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,p+'/'+str(i))]
 return [] if a==b else [{'path':p,'before':a,'after':b}]
def compare(before,after):
 za,a=read(before);zb,b=read(after);groups={}
 for k in ['notes','versions','attachments','notebooks','links','captureDrafts']:
  key='key' if k=='captureDrafts' else 'id'
  aa={str(x.get(key,i)):x for i,x in enumerate(a[k])};bb={str(x.get(key,i)):x for i,x in enumerate(b[k])}
  changes=[{'id':i,'differences':differences(v,bb[i])} for i,v in aa.items() if i in bb and v!=bb[i]]
  groups[k]={'beforeCount':len(aa),'afterCount':len(bb),'missing':[i for i in aa if i not in bb],'added':[i for i in bb if i not in aa],'exactExisting':sum(i in bb and v==bb[i] for i,v in aa.items()),'changed':changes}
 other={k:differences(a.get(k),b.get(k),'/'+k) for k in sorted(set(a)|set(b)) if k not in groups and a.get(k)!=b.get(k)}
 names=set(zb.namelist());entries=[]
 for n in za.namelist():
  if n=='workspace.json' or n.endswith('/'):continue
  x=za.read(n);exists=n in names
  entries.append({'name':n,'beforeBytes':len(x),'afterBytes':len(zb.read(n)) if exists else None,'exists':exists,'equalBytes':exists and x==zb.read(n)})
 return {'before':str(before),'after':str(after),'groups':groups,'otherDifferences':other,'entries':entries}

if __name__=='__main__':
 root=pathlib.Path(sys.argv[1]);ev=root/'evidence/v08/kanso-cold-371';own=root/'.artifacts/kanso-cold-371'
 source=own/'bundle/kanso365-review/frozen/native/final-native-output.zip'
 names=['baseline-imported-native.zip','task-one-cold-offline-native.zip','task-one-synced-native.zip','restore-one-before-task-two-native.zip','task-two-complete-native.zip','final-native-output.zip']
 pairs=[(source,ev/'downloads'/n) for n in names]
 pairs += [(ev/'downloads/task-one-synced-native.zip',ev/'downloads/restore-one-before-task-two-native.zip'),(ev/'downloads/task-two-complete-native.zip',ev/'downloads/final-native-output.zip')]
 results=[compare(a,b) for a,b in pairs]
 out=ev/'native-roundtrip-values-and-bytes.json';out.write_text(json.dumps(results,ensure_ascii=False,indent=2))
 summary=[]
 for r in results:
  groups={}
  for k,g in r['groups'].items():
   fields=collections.Counter(d['path'] for x in g['changed'] for d in x['differences'])
   groups[k]={q:g[q] for q in ['beforeCount','afterCount','missing','added','exactExisting']}
   groups[k]['changedFields']=dict(fields)
  summary.append({'before':pathlib.Path(r['before']).name,'after':pathlib.Path(r['after']).name,'groups':groups,'otherChanged':list(r['otherDifferences']),'entriesCompared':len(r['entries']),'entryDifferences':[x for x in r['entries'] if not x['equalBytes']]})
 (ev/'native-roundtrip-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
 print(json.dumps(summary,ensure_ascii=False))
