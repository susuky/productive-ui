from pathlib import Path
import json,zipfile,difflib
root=Path('/home/nvidia/ping/productive-ui');ev=root/'evidence/v08/kanso-refinement-42'
a=zipfile.ZipFile(ev/'native/candidate-before-import.zip');b=zipfile.ZipFile(ev/'native/candidate-after-import.zip')
wa=json.loads(a.read('workspace.json'));wb=json.loads(b.read('workspace.json'))
(ev/'native/candidate-before-workspace.json').write_text(json.dumps(wa,ensure_ascii=False,indent=2))
(ev/'native/candidate-after-workspace.json').write_text(json.dumps(wb,ensure_ascii=False,indent=2))
records=[]
missing={'missing':True}
def cmp(x,y,path=''):
 if type(x)!=type(y):
  records.append({'path':path,'equal':False,'before':x,'after':y,'kind':'type'});return
 if isinstance(x,dict):
  for k in sorted(set(x)|set(y)):
   if k not in x or k not in y:records.append({'path':path+'/'+k,'equal':False,'before':x.get(k,missing),'after':y.get(k,missing),'kind':'missing'})
   else:cmp(x[k],y[k],path+'/'+k)
 elif isinstance(x,list):
  for i in range(max(len(x),len(y))):
   if i>=len(x) or i>=len(y):records.append({'path':path+'/'+str(i),'equal':False,'before':x[i] if i<len(x) else missing,'after':y[i] if i<len(y) else missing,'kind':'missing'})
   else:cmp(x[i],y[i],path+'/'+str(i))
  if not x and not y:records.append({'path':path,'equal':True,'before':[],'after':[],'kind':'empty-array'})
 else:records.append({'path':path,'equal':x==y,'before':x,'after':y,'kind':'value'})
cmp(wa,wb)
(ev/'candidate-native-field-comparison.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
entries=[]
def meta(z,n):
 i=z.getinfo(n);return {'filename':i.filename,'dateTime':i.date_time,'compression':i.compress_type,'uncompressedBytes':i.file_size,'compressedBytes':i.compress_size,'createSystem':i.create_system,'flagBits':i.flag_bits,'externalAttributes':i.external_attr,'extraRawHex':i.extra.hex(),'comment':i.comment.decode('utf8','replace')}
for name in sorted(set(a.namelist())|set(b.namelist())):
 exists_a=name in a.namelist();exists_b=name in b.namelist()
 entries.append({'name':name,'beforeExists':exists_a,'afterExists':exists_b,'bytesEqual':exists_a and exists_b and a.read(name)==b.read(name),'beforeMetadata':meta(a,name) if exists_a else None,'afterMetadata':meta(b,name) if exists_b else None})
result={'before':str(ev/'native/candidate-before-import.zip'),'after':str(ev/'native/candidate-after-import.zip'),'archiveBytesEqual':(ev/'native/candidate-before-import.zip').read_bytes()==(ev/'native/candidate-after-import.zip').read_bytes(),'entryOrderEqual':a.namelist()==b.namelist(),'entries':entries,'comparedFields':len(records),'equalFields':sum(r['equal'] for r in records),'fieldDifferences':[r for r in records if not r['equal']],'noteCount':len(wa['notes']),'attachmentCount':len(wa['attachments']),'versionCount':len(wa['versions']),'noteIdsEqual':[n['id'] for n in wa['notes']]==[n['id'] for n in wb['notes']],'linksEqual':wa['links']==wb['links']}
(ev/'candidate-native-comparison-summary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('NATIVE',len(entries),sum(e['bytesEqual'] for e in entries),len(records),len(result['fieldDifferences']),'NOTES',len(wa['notes']),'ATTACHMENTS',len(wa['attachments']))
print('DIFFERENCES',json.dumps(result['fieldDifferences'],ensure_ascii=False))
print('RAW DIFFERENT',[e['name'] for e in entries if not e['bytesEqual']])
canvas=next(n for n in wa['notes'] if n['id']=='17a39832-a059-4ffc-b875-30a62081bd43')
print('CANVAS CONTENT KEYS',canvas['content'].keys());print('ATTACHMENTS',json.dumps(wa['attachments'],ensure_ascii=False)[:4500])

from pathlib import Path
import json,zipfile,difflib,base64
root=Path('/home/nvidia/ping/productive-ui');ev=root/'evidence/v08/kanso-refinement-42'
za=zipfile.ZipFile(ev/'native/candidate-before-import.zip');zb=zipfile.ZipFile(ev/'native/candidate-after-import.zip');zbase=zipfile.ZipFile(ev/'native/baseline-adjacent-workspace.zip');zo=zipfile.ZipFile(ev/'inputs/original-workspace.zip')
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
(ev/'candidate-adjacent-native-comparison.json').write_text(json.dumps(adj,ensure_ascii=False,indent=2))
attachments=[]
for old in a['attachments']:
 new=next(x for x in b['attachments'] if x['id']==old['id'])
 before_name='attachments/'+old['path'];after_name='attachments/'+new['path']
 actual_event=ar['final']['file']['paste']
 attachments.append({'id':old['id'],'noteId':old['note_id'],'before':old,'after':new,'beforeArchiveEntry':before_name,'afterArchiveEntry':after_name,'bytesEqual':za.read(before_name)==zb.read(after_name),'byteLength':len(za.read(before_name)),'eventKeys':list(actual_event),'files':[{k:v for k,v in f.items() if k not in ['base64','bytes']} for f in actual_event.get('files',[])]})
(ev/'candidate-attachment-roundtrip-comparison.json').write_text(json.dumps(attachments,ensure_ascii=False,indent=2))
raw_diffs=[]
for name in sorted(set(za.namelist())&set(zb.namelist())):
 if name.endswith('.md') and za.read(name)!=zb.read(name):
  x=za.read(name).decode();y=zb.read(name).decode()
  raw_diffs.append({'name':name,'before':x,'after':y,'unifiedDiff':''.join(difflib.unified_diff(x.splitlines(True),y.splitlines(True),fromfile='before/'+name,tofile='after/'+name))})
(ev/'candidate-native-markdown-raw-differences.json').write_text(json.dumps(raw_diffs,ensure_ascii=False,indent=2))
canvas_id='17a39832-a059-4ffc-b875-30a62081bd43'
oc=note(original,canvas_id);ac=note(a,canvas_id);bc=note(b,canvas_id)
canvas={'original':oc,'beforeImport':ac,'afterImport':bc,'elementsOriginalToFinalEqual':oc['content']['elements']==ac['content']['elements'],'filesOriginalToFinalEqual':oc['content']['files']==ac['content']['files'],'elementsRoundtripEqual':ac['content']['elements']==bc['content']['elements'],'wholeContentRoundtripEqual':ac['content']==bc['content'],'elementCount':len(ac['content']['elements']),'elementIds':[e['id'] for e in ac['content']['elements']],'bindings':[{'id':e['id'],'startBinding':e.get('startBinding'),'endBinding':e.get('endBinding'),'boundElements':e.get('boundElements')} for e in ac['content']['elements']]}
(ev/'candidate-canvas-native-comparison.json').write_text(json.dumps(canvas,ensure_ascii=False,indent=2))
print('ADJACENT',[(k,v['editorTextEqual'],v['contentIgnoringGeneratedIdsEqual']) for k,v in adj.items()])
for k in ['html','math','markdown','file']:
 print(k,'before',[(x['type'],str(x.get('content'))[:120]) for x in adj[k]['before']['content']['blocks'][:3]],'after',[(x['type'],str(x.get('content'))[:120]) for x in adj[k]['after']['content']['blocks'][:3]])
print('ATTACHMENTS',json.dumps(attachments,ensure_ascii=False)[:3000])
print('RAW DIFF',json.dumps(raw_diffs,ensure_ascii=False)[:2000])
print('CANVAS',canvas['elementCount'],canvas['elementsOriginalToFinalEqual'],canvas['filesOriginalToFinalEqual'],canvas['wholeContentRoundtripEqual'])
print('CLIP FILES',[p.name for p in ev.glob('*clipboard-file*')])
print('EVENT FILE KEYS',[list(f) for f in ar['final']['file']['paste'].get('files',[])])
