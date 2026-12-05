import json, pathlib, zipfile
p=pathlib.Path('evidence/v08/daily-cold-24')
za=zipfile.ZipFile(p/'downloads/kanso-workspace-full.zip')
zb=zipfile.ZipFile(p/'downloads/kanso-workspace-fresh-import-reexport.zip')
a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'))
prior=json.loads((p/'kanso-workspace-complete-comparison.json').read_text())
idmap=prior['noteIdMap'];bookmap=prior['notebookIdMap']
aa={x['id']:x for x in a['notes']};bb={x['id']:x for x in b['notes']}
def diffs(x,y,path=''):
 if type(x)!=type(y):return [{'path':path,'source':x,'import':y}]
 if isinstance(x,dict):return sum((diffs(x.get(k),y.get(k),path+'/'+str(k)) for k in sorted(x.keys()|y.keys())),[])
 if isinstance(x,list):return sum((diffs(x[i] if i<len(x) else None,y[i] if i<len(y) else None,path+'/'+str(i))for i in range(max(len(x),len(y)))),[])
 return [] if x==y else [{'path':path,'source':x,'import':y}]
def remap(v,ids):
 if isinstance(v,dict):return {k:remap(x,ids)for k,x in v.items()}
 if isinstance(v,list):return [remap(x,ids)for x in v]
 if isinstance(v,str):
  if v in ids:return ids[v]
  if '?note=' in v or '#block=' in v:
   for old,new in ids.items():v=v.replace('?note='+old,'?note='+new).replace('#block='+old,'#block='+new)
  return v
 return v
notes=[]
for sid,did in idmap.items():
 old=aa[sid];new=bb[did];blocks={}
 def collect(x,y):
  if isinstance(x,list)and isinstance(y,list):
   for u,v in zip(x,y):collect(u,v)
  elif isinstance(x,dict)and isinstance(y,dict):
   if 'id'in x and 'type'in x and 'id'in y and 'type'in y:blocks[x['id']]=y['id']
   for key in x.keys()&y.keys():collect(x[key],y[key])
 collect(old.get('content'),new.get('content'))
 def canon(v):
  if isinstance(v,list):return [canon(x)for x in v]
  if not isinstance(v,dict):return v
  out={k:canon(x)for k,x in v.items()}
  if 'id'in v and v.get('type')in ['paragraph','heading','bulletListItem','numberedListItem','checkListItem']:
   if isinstance(out.get('content'),str):out['content']=[{'type':'text','text':out['content'],'styles':{}}]
   props={'backgroundColor':'default','textColor':'default','textAlignment':'left'}
   props.update(out.get('props',{}));out['props']=props;out.setdefault('children',[])
  return out
 transformed=remap(canon(old),{**idmap,**bookmap,**blocks})
 normnew=canon(new)
 notes.append({'sourceId':sid,'importId':did,'title':old['title'],'blockIdMap':blocks,'allFieldsEqualAfterExplicitIdAndDefaultRepresentationMapping':transformed==normnew,'remainingDifferences':diffs(transformed,normnew),'rawContentDifferences':diffs(old.get('content'),new.get('content'))})
versions=[]
for v in a['versions']:
 dest=next((x for x in b['versions']if x['id']==v['id']),None)
 versions.append({'id':v['id'],'allFieldsEqual':remap(v,idmap)==dest,'differences':diffs(remap(v,idmap),dest)})
aliascheck=[{'source':v,'mapped':remap(v,idmap),'present':remap(v,idmap)in b['aliases']}for v in a['aliases']]
binary=[]
for name in za.namelist():
 if name=='workspace.json':continue
 exists=name in zb.namelist()
 binary.append({'name':name,'sourceBytes':len(za.read(name)),'destinationBytes':len(zb.read(name))if exists else None,'completeBytesEqual':exists and za.read(name)==zb.read(name)})
other={}
for key in ['workspaces','notionImports','settings','agent','courses','personalTasks','graphDismissals','attachments','htmlAssets']:
 other[key]={'allFieldsEqual':a[key]==b[key],'differences':diffs(a[key],b[key])}
nativeA=json.loads((p/'downloads/kanso-canvas-final.excalidraw').read_text());nativeB=json.loads((p/'downloads/kanso-canvas-fresh-import-reexport.excalidraw').read_text())
native={'allTopLevelDifferences':diffs(nativeA,nativeB),'elementCount':len(nativeA['elements']),'idsEqual':[e['id']for e in nativeA['elements']]==[e['id']for e in nativeB['elements']]}
result={'method':'Compare full native files directly. Preserve raw differences. Explicit collision maps for note/notebook/block IDs; document string content is compared as full text spans and missing default block props are made explicit. URLs are remapped only for known note and block targets. Binary entries are compared byte for byte, with no hashes.','notes':notes,'links':prior['links'],'aliases':aliascheck,'versions':versions,'archiveBinaryEntries':binary,'otherWorkspaceFields':other,'nativeCanvas':native}
(p/'kanso-complete-native-field-ledger.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'notes':len(notes),'allMappedNoteFieldsEqual':all(n['allFieldsEqualAfterExplicitIdAndDefaultRepresentationMapping']for n in notes),'remaining':[{ 'id':n['sourceId'],'paths':[v['path']for v in n['remainingDifferences']]}for n in notes if n['remainingDifferences']],'versionsEqual':all(v['allFieldsEqual']for v in versions),'aliasesAllPresent':all(v['present']for v in aliascheck),'binaryEntries':binary,'otherFieldsEqual':{k:v['allFieldsEqual']for k,v in other.items()},'nativeDifferencePaths':[x['path']for x in native['allTopLevelDifferences']]},ensure_ascii=False))
