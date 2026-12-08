import zipfile,json,sys
a=zipfile.ZipFile(sys.argv[1]);b=zipfile.ZipFile(sys.argv[2]);x=json.loads(a.read('workspace.json'));y=json.loads(b.read('workspace.json'))
byid={f['id']:f for f in y['attachments']}
report={'noteCounts':[len(x['notes']),len(y['notes'])],'sameAttachmentIds':{f['id'] for f in x['attachments']}==set(byid),'files':[],'captureDraftsEqual':x['captureDrafts']==y['captureDrafts']}
for old in x['attachments']:
 new=byid[old['id']]
 left=a.read('attachments/'+old['path']);right=b.read('attachments/'+new['path'])
 report['files'].append({'id':old['id'],'name':old['name'],'bytes':len(left),'equal':left==right,'metadataPreserved':all(old[k]==new.get(k) for k in old if k!='path'),'storedPaths':[old['path'],new['path']]})
for name in a.namelist():
 if name.startswith('capture-drafts/') and not name.endswith('/'): report['files'].append({'path':name,'bytes':len(a.read(name)),'equal':a.read(name)==b.read(name)})
open(sys.argv[3],'w').write(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
