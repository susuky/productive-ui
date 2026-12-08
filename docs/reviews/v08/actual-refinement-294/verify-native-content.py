from pathlib import Path
import json,zipfile,importlib.util,sys
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/actual-refinement-294';D=R/'docs/reviews/v08/actual-refinement-294'
s=importlib.util.spec_from_file_location('atlas_reader',D/'read-native-atlas.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
label=sys.argv[1];ap=Path(sys.argv[2]);kp=Path(sys.argv[3])
a0=m.read_atlas(E/'inputs/atlas-fresh-submitted-next-edit.atlas');a=m.read_atlas(ap)
r0={x['value']['id']:x['value'] for x in a0['lines'] if x['type']=='record'};r={x['value']['id']:x['value'] for x in a['lines'] if x['type']=='record'}
changed=[]
for id,old in r0.items():
 if id in r and old['data']!=r[id]['data']:changed.append({'id':id,'kind':old['kind'],'changedFields':[k for k in old['data'].keys()|r[id]['data'].keys() if old['data'].get(k)!=r[id]['data'].get(k)]})
pending='e9367b37-f308-4a03-bfe6-051f4db062db';sets=[v for v in r.values() if v['kind']=='sets' and v['data'].get('sessionId')==pending and not v.get('deletedAt')]
ar={'path':str(ap),'bytes':ap.stat().st_size,'records':len(r),'originalRecords':len(r0),'originalRecordIdsRetained':set(r0)<=set(r),'originalNamesRetained':all(r.get(id,{}).get('data',{}).get('name')==v['data'].get('name') for id,v in r0.items() if 'name' in v['data']),'originalMedia':[{'id':id,'bytes':len(b),'equalOriginal':a['media'].get(id)==b} for id,b in a0['media'].items()],'originalPlanDraftsRetained':[{k:v for k,v in x['value'].items() if k!='ownerId'} for x in a0['lines'][0]['value'].get('planDrafts',[])]==[{k:v for k,v in x['value'].items() if k!='ownerId'} for x in a['lines'][0]['value'].get('planDrafts',[])],'planDraftOwnerRemapped':a0['lines'][0]['value'].get('ownerId')!=a['lines'][0]['value'].get('ownerId'),'changedOriginalBusiness':changed,'pendingSession':{'name':r[pending]['data']['name'],'status':r[pending]['data']['status'],'sets':len(sets),'recorded':sum(v['data'].get('status')!='planned' for v in sets),'planned':sum(v['data'].get('status')=='planned' for v in sets),'originalNoteRetained':r[pending]['data']['note'].startswith(r0[pending]['data']['note'])},'newSessions':[{'id':id,'name':v['data'].get('name'),'status':v['data'].get('status'),'durationSeconds':v['data'].get('durationSeconds'),'noteChars':len(v['data'].get('note','')),'sets':len([s for s in r.values() if s['kind']=='sets' and s['data'].get('sessionId')==id and not s.get('deletedAt')]),'recorded':len([s for s in r.values() if s['kind']=='sets' and s['data'].get('sessionId')==id and not s.get('deletedAt') and s['data'].get('status')!='planned'])} for id,v in r.items() if id not in r0 and v['kind']=='sessions']}
z0=zipfile.ZipFile(E/'inputs/kanso-fresh-next-edit.zip');z=zipfile.ZipFile(kp);w0=json.loads(z0.read('workspace.json'));w=json.loads(z.read('workspace.json'));n0={n['id']:n for n in w0['notes']};n={n['id']:n for n in w['notes']}
def texts(v):
 if isinstance(v,dict):
  if isinstance(v.get('text'),str):yield v['text']
  if isinstance(v.get('markdown'),str):yield v['markdown']
  for k,x in v.items():
   if k!='text':yield from texts(x)
 elif isinstance(v,list):
  for x in v:yield from texts(x)
retained=[{'id':id,'title':old['title'],'titleRetained':n.get(id,{}).get('title')==old['title'],'contentEqual':n.get(id,{}).get('content')==old.get('content'),'originalTextRetained':all(t in ''.join(texts(n.get(id,{}).get('content',{}))) for t in texts(old.get('content',{})))} for id,old in n0.items()]
f={x['id']:x for x in w['attachments']};media=[]
for old in w0['attachments']:
 current=f.get(old['id']);media.append({'noteId':old['note_id'],'name':old['name'],'bytes':len(z0.read('attachments/'+old['path'])),'equalOriginal':bool(current) and z.read('attachments/'+current['path'])==z0.read('attachments/'+old['path'])})
draft=[]
for old in w0.get('captureDrafts',[]):
 current=next((d for d in w.get('captureDrafts',[]) if d['key']==old['key']),None)
 draft.append({'key':old['key'],'contentEqual':bool(current) and current['data']==old['data'],'files':[{'name':file['name'],'bytes':len(z0.read(file['path'])),'equalOriginal':bool(current) and any(f['name']==file['name'] and z.read(f['path'])==z0.read(file['path']) for f in current['files'])} for file in old['files']]})
versions=[p for p in z0.namelist() if p.startswith('versions/')];kr={'path':str(kp),'bytes':kp.stat().st_size,'counts':{key:len(value) for key,value in w.items() if isinstance(value,list)},'originalNoteIdsRetained':set(n0)<=set(n),'notes':retained,'originalAttachments':media,'originalDrafts':draft,'originalVersions':len(versions),'originalVersionsRetained':all(p in z.namelist() and z.read(p)==z0.read(p) for p in versions),'newNotes':[{'id':id,'title':x['title'],'kind':x['kind'],'textChars':len(''.join(texts(x.get('content',{})))),'contentKeys':list(x.get('content',{}))} for id,x in n.items() if id not in n0]}
result={'atlas':ar,'kanso':kr};(E/(label+'-business-retention.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'label':label,'atlas':{k:ar[k] for k in ['records','originalRecordIdsRetained','originalNamesRetained','originalPlanDraftsRetained','pendingSession','newSessions']},'kanso':{'counts':kr['counts'],'originalNoteIdsRetained':kr['originalNoteIdsRetained'],'originalTextsRetained':all(x['originalTextRetained'] for x in retained),'originalAttachmentsEqual':all(x['equalOriginal'] for x in media),'drafts':draft,'originalVersionsRetained':kr['originalVersionsRetained'],'newNotes':kr['newNotes']}},ensure_ascii=False))
