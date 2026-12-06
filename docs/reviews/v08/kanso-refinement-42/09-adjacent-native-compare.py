from pathlib import Path
import json,zipfile,difflib,base64
root=Path('/home/nvidia/ping/productive-ui');ev=root/'evidence/v08/kanso-refinement-42'
za=zipfile.ZipFile(ev/'native/final-before-import.zip');zb=zipfile.ZipFile(ev/'native/final-after-import.zip');zbase=zipfile.ZipFile(ev/'native/baseline-adjacent-workspace.zip');zo=zipfile.ZipFile(ev/'inputs/original-workspace.zip')
a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'));base=json.loads(zbase.read('workspace.json'));original=json.loads(zo.read('workspace.json'))
ar=json.loads((ev/'adjacent-results.json').read_text())
def nid(url):return url.split('note=')[1]
def note(w,id):return next(n for n in w['notes'] if n['id']==id)
def semantic(v):
 if isinstance(v,list):return [semantic(i) for i in v]
 if isinstance(v,dict):return {k:semantic(x) for k,x in v.items() if k!='id'}
 return v
adj={}
for name in ar['before']:
 x=note(base,nid(ar['before'][name]['url']));y=note(a,nid(ar['final'][name]['url']))
 adj[name]={'before':x,'after':y,'beforeEditorText':ar['before'][name]['actual'],'afterEditorText':ar['final'][name]['actual'],'editorTextEqual':ar['before'][name]['actual']==ar['final'][name]['actual'],'contentIgnoringGeneratedIdsEqual':semantic(x['content'])==semantic(y['content'])}
(ev/'adjacent-native-comparison.json').write_text(json.dumps(adj,ensure_ascii=False,indent=2))
attachments=[]
for old in a['attachments']:
 new=next(x for x in b['attachments'] if x['id']==old['id'])
 before_name='attachments/'+old['path'];after_name='attachments/'+new['path']
 actual_event=ar['final']['file']['paste']
 attachments.append({'id':old['id'],'noteId':old['note_id'],'before':old,'after':new,'beforeArchiveEntry':before_name,'afterArchiveEntry':after_name,'bytesEqual':za.read(before_name)==zb.read(after_name),'byteLength':len(za.read(before_name)),'eventKeys':list(actual_event),'files':[{k:v for k,v in f.items() if k not in ['base64','bytes']} for f in actual_event.get('files',[])]})
(ev/'attachment-roundtrip-comparison.json').write_text(json.dumps(attachments,ensure_ascii=False,indent=2))
raw_diffs=[]
for name in sorted(set(za.namelist())&set(zb.namelist())):
 if name.endswith('.md') and za.read(name)!=zb.read(name):
  x=za.read(name).decode();y=zb.read(name).decode()
  raw_diffs.append({'name':name,'before':x,'after':y,'unifiedDiff':''.join(difflib.unified_diff(x.splitlines(True),y.splitlines(True),fromfile='before/'+name,tofile='after/'+name))})
(ev/'native-markdown-raw-differences.json').write_text(json.dumps(raw_diffs,ensure_ascii=False,indent=2))
canvas_id='17a39832-a059-4ffc-b875-30a62081bd43'
oc=note(original,canvas_id);ac=note(a,canvas_id);bc=note(b,canvas_id)
canvas={'original':oc,'beforeImport':ac,'afterImport':bc,'elementsOriginalToFinalEqual':oc['content']['elements']==ac['content']['elements'],'filesOriginalToFinalEqual':oc['content']['files']==ac['content']['files'],'elementsRoundtripEqual':ac['content']['elements']==bc['content']['elements'],'wholeContentRoundtripEqual':ac['content']==bc['content'],'elementCount':len(ac['content']['elements']),'elementIds':[e['id'] for e in ac['content']['elements']],'bindings':[{'id':e['id'],'startBinding':e.get('startBinding'),'endBinding':e.get('endBinding'),'boundElements':e.get('boundElements')} for e in ac['content']['elements']]}
(ev/'canvas-native-comparison.json').write_text(json.dumps(canvas,ensure_ascii=False,indent=2))
print('ADJACENT',[(k,v['editorTextEqual'],v['contentIgnoringGeneratedIdsEqual']) for k,v in adj.items()])
for k in ['html','math','markdown','file']:
 print(k,'before',[(x['type'],str(x.get('content'))[:120]) for x in adj[k]['before']['content']['blocks'][:3]],'after',[(x['type'],str(x.get('content'))[:120]) for x in adj[k]['after']['content']['blocks'][:3]])
print('ATTACHMENTS',json.dumps(attachments,ensure_ascii=False)[:3000])
print('RAW DIFF',json.dumps(raw_diffs,ensure_ascii=False)[:2000])
print('CANVAS',canvas['elementCount'],canvas['elementsOriginalToFinalEqual'],canvas['filesOriginalToFinalEqual'],canvas['wholeContentRoundtripEqual'])
print('CLIP FILES',[p.name for p in ev.glob('*clipboard-file*')])
print('EVENT FILE KEYS',[list(f) for f in ar['final']['file']['paste'].get('files',[])])
