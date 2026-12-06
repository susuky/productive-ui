import zipfile,json
from pathlib import Path
root=Path('evidence/v08/daily-cold-35')
za=zipfile.ZipFile(root/'kanso-workspace-original.zip')
zb=zipfile.ZipFile(root/'kanso-workspace-imported.zip')
a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'))
def diff(x,y,path=''):
 out=[]
 if type(x)!=type(y):return [{'path':path,'before':x,'after':y}]
 if isinstance(x,dict):
  for k in sorted(set(x)|set(y)):
   if k not in x:out.append({'path':path+'/'+k,'before_missing':True,'after':y[k]})
   elif k not in y:out.append({'path':path+'/'+k,'before':x[k],'after_missing':True})
   else:out+=diff(x[k],y[k],path+'/'+k)
 elif isinstance(x,list):
  if len(x)!=len(y):out.append({'path':path+'/length','before':len(x),'after':len(y)})
  for i in range(max(len(x),len(y))):
   if i>=len(x):out.append({'path':path+'/'+str(i),'before_missing':True,'after':y[i]})
   elif i>=len(y):out.append({'path':path+'/'+str(i),'before':x[i],'after_missing':True})
   else:out+=diff(x[i],y[i],path+'/'+str(i))
 elif x!=y:out.append({'path':path,'before':x,'after':y})
 return out
ownids=[n['id'] for n in a['notes'] if '35' in n['title']]
owna={n['id']:n for n in a['notes'] if n['id'] in ownids}
ownb={n['id']:n for n in b['notes'] if n['id'] in ownids}
relevantlinksA=[l for l in a['links'] if any(l.get(k) in ownids for k in ['source','target','source_id','target_id'])]
relevantlinksB=[l for l in b['links'] if any(l.get(k) in ownids for k in ['source','target','source_id','target_id'])]
allDiff=diff(a,b)
nativefiles=[]
for name in sorted(set(za.namelist())|set(zb.namelist())):
 if name=='workspace.json':continue
 aa=za.read(name) if name in za.namelist() else None
 bb=zb.read(name) if name in zb.namelist() else None
 nativefiles.append({'path':name,'before_bytes':len(aa) if aa is not None else None,'after_bytes':len(bb) if bb is not None else None,'exact_equal':aa==bb})
report={'method':'Recursive exact native field comparison; no keys ignored. Complete before/after values retained. All exported supplemental files compared directly without digests.','ownedIds':ownids,'ownedNotesDiff':diff(owna,ownb),'ownedLinksBefore':relevantlinksA,'ownedLinksAfter':relevantlinksB,'ownedLinksDiff':diff(relevantlinksA,relevantlinksB),'allWorkspaceDiff':allDiff,'nativeFiles':nativefiles}
(root/'kanso-workspace-field-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(root/'kanso-native-original-complete.json').write_text(json.dumps(a,ensure_ascii=False,indent=2))
(root/'kanso-native-imported-complete.json').write_text(json.dumps(b,ensure_ascii=False,indent=2))
print(json.dumps({'ownedNoteDifferences':len(report['ownedNotesDiff']),'ownDifferences':report['ownedNotesDiff'],'ownedLinkDifferences':len(report['ownedLinksDiff']),'workspaceDifferenceCount':len(allDiff),'workspaceDifferencePaths':[d['path'] for d in allDiff],'nativeFileDifferences':[d for d in nativefiles if not d['exact_equal']]},ensure_ascii=False))
