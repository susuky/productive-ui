from pathlib import Path
import json, zipfile
ROOT=Path(__file__).resolve().parents[4]
E=ROOT/'evidence/v08/actual-refinement-427'
N=E/'natives'
WORK='394ef4f3-5631-49b2-9e4a-1937fb0f6b68'
WORK_MD='notes/十二月工作坊/週五工作坊｜到場交接與住戶回訪.md'
def read_zip(p):
    z=zipfile.ZipFile(p)
    return z,json.loads(z.read('workspace.json'))
def compare(a_name,b_name,continued=None):
    za,a=read_zip(N/a_name); zb,b=read_zip(N/b_name)
    out={'input':a_name,'output':b_name,'counts':{side:{k:len(m.get(k,[])) for k in ['notes','versions','attachments','captureDrafts','aliases','links','notebooks','workspaces']} for side,m in [('input',a),('output',b)]},'records':{},'intentionalContinuation':{},'binary':{},'media':{},'draft':{},'portableNotes':{}}
    failed=[]
    for kind in ['notes','versions','links','notebooks','workspaces']:
        index={r['id']:r for r in b[kind]}
        missing=[]; changed=[]
        for r in a[kind]:
            s=index.get(r['id'])
            if s is None: missing.append(r['id']); continue
            if r!=s:
                delta={k:{'before':r.get(k),'after':s.get(k)} for k in sorted(set(r)|set(s)) if r.get(k)!=s.get(k)}
                if kind=='notes' and r['id']==continued:
                    out['intentionalContinuation'][r['id']]=delta
                    if set(delta)-{'content','list_updated_at','updated_at'}: failed.append('unexpectedContinuationFields')
                else: changed.append({'id':r['id'],'fields':delta})
        out['records'][kind]={'checked':len(a[kind]),'missing':missing,'changed':changed}
        if missing or changed: failed.append(kind)
    aliases_missing=[r for r in a.get('aliases',[]) if r not in b.get('aliases',[])]
    out['records']['aliases']={'checked':len(a.get('aliases',[])),'missing':aliases_missing}
    if aliases_missing: failed.append('aliases')
    maps={}; media=[]; metadata=[]
    bix={r['id']:r for r in b['attachments']}
    for r in a['attachments']:
        s=bix.get(r['id'])
        if s is None: metadata.append({'missing':r['id']}); continue
        sr=dict(s); sr['path']=r['path']
        if sr!=r: metadata.append({'id':r['id'],'before':r,'after':s})
        p,q='attachments/'+r['path'],'attachments/'+s['path']
        same=p in za.namelist() and q in zb.namelist() and za.read(p)==zb.read(q)
        media.append({'id':r['id'],'inputEntry':p,'outputEntry':q,'inputBytes':len(za.read(p)) if p in za.namelist() else None,'equal':same})
        maps[s['path']]=r['path']
    out['media']={'checked':len(media),'metadataDifferences':metadata,'files':media}
    if metadata or not all(x['equal'] for x in media): failed.append('attachments')
    payloads=[]
    for p in za.namelist():
        if p.startswith(('documents/','versions/')) and not p.endswith('/'):
            if continued and p.startswith('documents/') and Path(p).stem==continued:
                out['intentionalContinuation']['document']={'entry':p,'beforeBytes':len(za.read(p)),'afterBytes':len(zb.read(p))}
                continue
            payloads.append({'entry':p,'bytes':len(za.read(p)),'equal':p in zb.namelist() and za.read(p)==zb.read(p)})
    out['binary']={'checked':len(payloads),'files':payloads}
    if not all(x['equal'] for x in payloads): failed.append('nativePayloads')
    olddraft=a.get('captureDrafts',[]); newdraft=b.get('captureDrafts',[])
    draftfiles=[]
    for r in olddraft:
        for f in r.get('files',[]):
            p=f['path'];draftfiles.append({'entry':p,'bytes':len(za.read(p)),'equal':p in zb.namelist() and za.read(p)==zb.read(p)})
    out['draft']={'completeRecordsEqual':olddraft==newdraft,'files':draftfiles}
    if olddraft!=newdraft or not all(x['equal'] for x in draftfiles): failed.append('draft')
    markdown=[]
    for p in za.namelist():
        if p.startswith('notes/') and p.endswith('.md'):
            if continued and p==WORK_MD:
                out['intentionalContinuation']['portableNote']=p
                continue
            if p not in zb.namelist(): markdown.append({'entry':p,'equal':False,'missing':True}); continue
            old=za.read(p).decode(); new=zb.read(p).decode()
            for newer,older in maps.items(): new=new.replace(newer,older)
            markdown.append({'entry':p,'equal':old==new})
    out['portableNotes']={'checked':len(markdown),'attachmentStoragePathsMappedByExistingId':True,'files':markdown}
    if not all(x['equal'] for x in markdown): failed.append('portableNotes')
    known={'workspace.json'}|{x['entry'] for x in payloads}|{x['entry'] for x in draftfiles}|{x['entry'] for x in markdown}|{x['inputEntry'] for x in media}
    if continued:
        known|={p for p in za.namelist() if (continued in p and p.startswith('documents/')) or p==WORK_MD}
    remaining=[]
    for p in za.namelist():
        if p in known or p.endswith('/'): continue
        remaining.append({'entry':p,'equal':p in zb.namelist() and za.read(p)==zb.read(p)})
    out['otherEntries']=remaining
    if not all(x['equal'] for x in remaining): failed.append('otherEntries')
    out['otherNativeSections']={}
    for kind in ['agent','courses','personalTasks','graphDismissals','htmlAssets']:
        x,y=a.get(kind),b.get(kind)
        equal=x==y
        out['otherNativeSections'][kind]={'equal':equal,'before':x if not equal else None,'after':y if not equal else None}
        if not equal: failed.append(kind)
    out['settingsDifferences']=[k for k in set(a.get('settings',{}))|set(b.get('settings',{})) if a.get('settings',{}).get(k)!=b.get('settings',{}).get(k)] if isinstance(a.get('settings'),dict) else ('equal' if a.get('settings')==b.get('settings') else 'changed')
    out['pass']=not failed;out['failures']=failed
    za.close();zb.close();return out
cases=[
 ('original424_to_primary','input-424-complete.zip','primary-before-receiver.zip',None),
 ('original424_to_final_receiver','input-424-complete.zip','final-receiver-workspace.zip',None),
 ('original419_to_independent_continuation','input-419-complete.zip','final-independent-419-workspace.zip',None),
 ('primary_to_final_receiver','primary-before-receiver.zip','final-receiver-workspace.zip',WORK)
]
results={label:compare(a,b,c) for label,a,b,c in cases}
(E/'complete-native-preservation.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps({k:{'pass':v['pass'],'failures':v['failures'],'counts':v['counts'],'binaryChecked':v['binary']['checked'],'mediaChecked':v['media']['checked'],'draftEqual':v['draft']['completeRecordsEqual'],'portableChecked':v['portableNotes']['checked']} for k,v in results.items()},ensure_ascii=False))
