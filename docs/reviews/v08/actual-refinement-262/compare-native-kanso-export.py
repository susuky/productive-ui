import zipfile,json,sys
a=zipfile.ZipFile(sys.argv[1]);b=zipfile.ZipFile(sys.argv[2]);x=json.loads(a.read('workspace.json'));y=json.loads(b.read('workspace.json'))
xn={n['id']:n for n in x['notes']};yn={n['id']:n for n in y['notes']}
names=[n for n in a.namelist() if n.startswith(('attachments/','capture-drafts/')) and not n.endswith('/')]
report={'noteCounts':[len(xn),len(yn)],'sameNoteIds':set(xn)==set(yn),'allOriginalTitlesPreserved':all(n.get('title')==yn.get(i,{}).get('title') for i,n in xn.items()),'noteChanges':[{'id':i,'title':n.get('title'),'changedFields':[k for k in n if n[k]!=yn.get(i,{}).get(k)]} for i,n in xn.items() if n!=yn.get(i)],'attachments':[len(x['attachments']),len(y['attachments'])],'originalFiles':[{'path':n,'bytes':len(a.read(n)),'equal':n in b.namelist() and a.read(n)==b.read(n)} for n in names],'captureDraftCounts':[len(x.get('captureDrafts',[])),len(y.get('captureDrafts',[]))],'captureDraftsEqual':x.get('captureDrafts')==y.get('captureDrafts')}
open(sys.argv[3],'w').write(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
