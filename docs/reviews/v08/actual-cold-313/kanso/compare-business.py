import json,zipfile,sys,importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('raw',Path(__file__).with_name('compare-native.py'));raw=importlib.util.module_from_spec(spec);spec.loader.exec_module(raw)
left,right,out=sys.argv[1:]
r=raw.compare(left,right);za=zipfile.ZipFile(left);zb=zipfile.ZipFile(right);a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'))
mapped=[];attachmentbytes=[];bm={x['id']:x for x in b['attachments']}
for x in a['attachments']:
 y=bm.get(x['id'])
 if y:
  if x['path']!=y['path']:mapped.append({'attachmentId':x['id'],'beforePath':x['path'],'afterPath':y['path']})
  p=za.read('attachments/'+x['path']);q=zb.read('attachments/'+y['path'])
  attachmentbytes.append({'id':x['id'],'note_id':x['note_id'],'name':x['name'],'beforeBytes':len(p),'afterBytes':len(q),'directBytesEqual':p==q})
 else:attachmentbytes.append({'id':x['id'],'missing':True,'directBytesEqual':False})
semantic={}
for k,v in r['sections'].items():
 v=dict(v)
 if k=='attachments':v['differences']=[d for d in v['differences'] if not d['path'].endswith('/path')]
 semantic[k]=v
draftbytes=[]
for d in a.get('captureDrafts',[]):
 for f in d.get('files',[]):
  p=f['path'];q=next((g['path'] for e in b.get('captureDrafts',[]) if e['key']==d['key'] for g in e.get('files',[]) if g['name']==f['name']),None)
  draftbytes.append({'draftKey':d['key'],'name':f['name'],'beforePath':p,'afterPath':q,'directBytesEqual':bool(q) and za.read(p)==zb.read(q)})
markdown=[]
for n in za.namelist():
 if n.startswith('notes/') and n.endswith('.md') and n in zb.namelist():
  before=za.read(n).decode();after=zb.read(n).decode();remapped=before
  for m in mapped:remapped=remapped.replace(m['beforePath'],m['afterPath'])
  markdown.append({'path':n,'rawEqual':before==after,'equalAfterOnlyAttachmentPathRemapping':remapped==after})
result={'left':left,'right':right,'businessValues':semantic,'archiveEnvelopeDifferences':r['envelope'],'attachmentStoragePathRemapping':mapped,'originalMediaDirectBytes':attachmentbytes,'pendingMediaDirectBytes':draftbytes,'markdownComparisons':markdown,'binaryEntriesWithoutNormalization':r['binaryEntries'],'addedEntries':r['addedEntries']}
Path(out).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'business':{k:{'beforeCount':v.get('beforeCount'),'afterCount':v.get('afterCount'),'missing':v.get('missing',[]),'addedCount':len(v.get('added',[])),'differenceCount':len(v['differences'])} for k,v in semantic.items()},'storageRemappings':len(mapped),'originalMediaEqual':all(x['directBytesEqual'] for x in attachmentbytes),'pendingMediaEqual':all(x['directBytesEqual'] for x in draftbytes),'markdownUnequalAfterPathRemap':[x['path'] for x in markdown if not x['equalAfterOnlyAttachmentPathRemapping']]},ensure_ascii=False))
