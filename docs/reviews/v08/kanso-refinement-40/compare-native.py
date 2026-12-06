"""Compare complete native files. Keep raw differences and enumerate normalizations."""
from pathlib import Path
import json,zipfile,re
ROOT=Path(__file__).resolve().parents[4]
EV=ROOT/'evidence/v08/kanso-refinement-40'
ORIG=EV/'original-review'
OUT=EV/'comparisons'
OUT.mkdir(exist_ok=True)
def read(path):return json.loads(path.read_text())
def save(name,data): (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def differences(a,b,path='$'):
    if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
    result=[]
    if isinstance(a,dict):
        for key in sorted(set(a)|set(b)):
            if key not in a:result.append({'path':path+'.'+key,'beforeMissing':True,'after':b[key]})
            elif key not in b:result.append({'path':path+'.'+key,'before':a[key],'afterMissing':True})
            else:result+=differences(a[key],b[key],path+'.'+key)
    elif isinstance(a,list):
        for i in range(max(len(a),len(b))):
            if i>=len(a):result.append({'path':path+'['+str(i)+']','beforeMissing':True,'after':b[i]})
            elif i>=len(b):result.append({'path':path+'['+str(i)+']','before':a[i],'afterMissing':True})
            else:result+=differences(a[i],b[i],path+'['+str(i)+']')
    elif a!=b:result.append({'path':path,'before':a,'after':b})
    return result
def leaf_count(data):
    if isinstance(data,dict):return sum(leaf_count(x) for x in data.values())
    if isinstance(data,list):return sum(leaf_count(x) for x in data)
    return 1
def native_records(before,after):
    old={x['id']:x for x in before['elements']};new={x['id']:x for x in after['elements']}
    return {'beforeIds':list(old),'afterIds':list(new),'missingIds':sorted(set(old)-set(new)),
      'extraIds':sorted(set(new)-set(old)),'comparedOriginalLeafFields':leaf_count(before),
      'records':[{'id':id,'type':record['type'],'fullFieldDifferences':differences(record,new[id]) if id in new else [{'missing':True}]} for id,record in old.items()],
      'allRawDifferences':differences(before,after)}
base=read(ORIG/'kanso-canvas-after-reload.excalidraw')
file_base=read(ORIG/'kanso-canvas-before.excalidraw')
native={}
for name in ['first-immediate','later-settled','fresh-context-original-canvas','view-start','view-after-fit-2x','view-after-focus','view-after-annotation-focus','view-after-two-finger-pan','view-after-card-focus']:
    path=EV/'final'/(name+'.excalidraw')
    if path.exists():native[name]=native_records(base,read(path))
for name in ['empty-import-first','empty-import-settled','empty-import-reload','nonempty-new-native','fresh-context-imported-preparation']:
    path=EV/'final'/(name+'.excalidraw')
    if path.exists():native[name]=native_records(file_base,read(path))
save('native-records-every-field.json',native)
with zipfile.ZipFile(ORIG/'kanso-workspace-before.zip') as before_zip,zipfile.ZipFile(EV/'final/after-workspace-import.zip') as after_zip:
    before=json.loads(before_zip.read('workspace.json'));after=json.loads(after_zip.read('workspace.json'))
    common=set(before_zip.namelist())&set(after_zip.namelist())
    package={'originalMembers':before_zip.namelist(),'afterMembers':after_zip.namelist(),
       'removed':sorted(set(before_zip.namelist())-set(after_zip.namelist())),
       'added':sorted(set(after_zip.namelist())-set(before_zip.namelist())),
       'common':[{'path':name,'beforeBytes':len(before_zip.read(name)),'afterBytes':len(after_zip.read(name)),
          'bytesEqual':before_zip.read(name)==after_zip.read(name)} for name in sorted(common)]}
save('native-package-byte-comparison.json',package)
raw=differences(before,after)
records={}
for name,values in before.items():
    if isinstance(values,list) and all(isinstance(x,dict) and 'id' in x for x in values):
        old={x['id']:x for x in values};new={x['id']:x for x in after[name]}
        records[name]={'beforeCount':len(old),'afterCount':len(new),
          'missingIds':sorted(set(old)-set(new)),'extraIds':sorted(set(new)-set(old)),
          'records':[{'id':id,'comparedOriginalLeafFields':leaf_count(value),
             'differences':differences(value,new[id]) if id in new else [{'missing':True}]} for id,value in old.items()]}
    else:records[name]={'comparedOriginalLeafFields':leaf_count(values),'differences':differences(values,after.get(name))}
save('workspace-records-every-field.json',{'comparedOriginalLeafFields':leaf_count(before),'allRawDifferences':raw,'records':records})
def inline_text(value):
    if isinstance(value,str):return value
    if isinstance(value,list):return ''.join(inline_text(x) for x in value)
    if isinstance(value,dict):return value.get('text','')+inline_text(value.get('content',[]))
    return ''
before_fixture=next(n for n in before['notes'] if n['id']=='v12-attention')
after_fixture=next(n for n in after['notes'] if n['id']=='v12-attention')
fixture=[]
for a,b in zip(before_fixture['content']['blocks'],after_fixture['content']['blocks']):
    fixture.append({'id':a['id'],'idEqual':a['id']==b['id'],'type':a['type'],'typeEqual':a['type']==b['type'],
      'beforeText':inline_text(a.get('content','')),'afterText':inline_text(b.get('content','')),
      'textEqual':inline_text(a.get('content',''))==inline_text(b.get('content','')),
      'rawDifferences':differences(a,b)})
save('fixture-block-normalization.json',fixture)
normalizations={
 'workspace':{
  'rawDifferenceCount':len(raw),
  'fixtureBlockNormalizationCount':sum(x['path'].startswith('$.notes[0].content.blocks') for x in raw),
  'fixtureBlocks':len(fixture),'fixtureAllIdsTypesAndCompleteStringsEqual':all(x['idEqual'] and x['typeEqual'] and x['textEqual'] for x in fixture),
  'otherRawDifferences':[x for x in raw if not x['path'].startswith('$.notes[0].content.blocks')]},
 'directNativeImport':{'normalizations':native['empty-import-reload']['allRawDifferences']},
 'coldAuthoredReload':read(EV/'final/cold-authoring-diffs.json')['settledToReload']}
save('explicit-normalizations.json',normalizations)
own_ids=['7e91e1b4-1942-43ee-8f3d-0b442339308f','44680f26-e3ca-4d49-9ff2-eb920586aec8','3b9f0294-6a0e-4e58-ae34-7f797a338f8a']
old_notes={x['id']:x for x in before['notes']};new_notes={x['id']:x for x in after['notes']}
own={id:{'title':old_notes[id]['title'],'fullFieldDifferences':differences(old_notes[id],new_notes[id]),
 'relationships':{k:old_notes[id].get(k) for k in ['workspace_id','notebook_id','parent_page_id','favorite','tags']}} for id in own_ids}
own['canvasNativeRelations']=[{k:e.get(k) for k in ['id','type','x','y','width','height','text','originalText','containerId','boundElements','startBinding','endBinding','link','customData']} for e in base['elements']]
save('authored-records-and-relations.json',own)
inputs=read(ORIG/'original-inputs.json')['kanso']
long_text='\n'.join(inline_text(b.get('content',[])) for b in new_notes[own_ids[0]]['content']['blocks'])
child_text='\n'.join(inline_text(b.get('content',[])) for b in new_notes[own_ids[1]]['content']['blocks'])
lines=read(ORIG/'kanso-original-input-comparison.json')['everyLine']
strings={'documentLines':[{'input':x['input'],'presentExactly':x['input'] in long_text} for x in lines],
 'correction':{'input':inputs['correction'],'presentExactly':inputs['correction'] in long_text},
 'child':{'input':inputs['short'],'presentExactly':inputs['short'] in child_text},
 'canvas':[{'input':inputs[key],'textPreservedExactly':any(e.get('text')==inputs[key] for e in base['elements']),
    'originalTextPreservedExactly':any(e.get('originalText')==inputs[key] for e in base['elements'])} for key in ['canvas_a','canvas_b','canvas_long']],
 'freshUI':read(EV/'final/fresh-context-summary.json')}
save('complete-original-string-comparison.json',strings)
metric_summary={}
for path in (EV/'final').glob('*text-metrics.json'):
    data=read(path)
    metric_summary[path.name]={k:v for k,v in data['observation'].items() if k not in ['measurements','added']}
save('typography-observations.json',metric_summary)
summary={
 'nativeImmediateElementFieldsEqual':all(not r['fullFieldDifferences'] for r in native['first-immediate']['records']),
 'nativeSettledElementFieldsEqual':all(not r['fullFieldDifferences'] for r in native['later-settled']['records']),
 'nativeFirstAndSettledRawEqual':read(EV/'final/first-immediate.excalidraw')==read(EV/'final/later-settled.excalidraw'),
 'nativeElementCount':len(base['elements']),
 'workspaceStoredAuthoredCanvasElementCount':len(new_notes[own_ids[2]]['content']['elements']),
 'originalNoteIdsPreserved':set(old_notes)==set(new_notes),
 'authoredNotesEveryFieldEqual':all(not own[id]['fullFieldDifferences'] for id in own_ids),
 'workspaceRawDifferences':len(raw),'normalizations':normalizations,
 'packageRemovedCount':len(package['removed']),'packageChangedCommonFiles':[x['path'] for x in package['common'] if not x['bytesEqual']],
 'packageAddedFiles':package['added'],
 'emptyImport':read(EV/'final/empty-import-summary.json'),
 'nonemptyImport':read(EV/'final/nonempty-import-summary.json'),
 'originalRecordsAfterAllOperations':read(EV/'final/original-records-after-all-operations.json'),
 'textEnlargementAllComplete':all(x['complete'] and not x['fontMismatchCount'] and not x['numericLineHeightMismatchCount'] and not x['appearanceMismatchCount'] for x in metric_summary.values()),
 'viewNativeDifferences':{p.name:read(p) for p in (EV/'final').glob('view-*-diffs.json')},
 'coldAuthoring':{'width':read(EV/'final/cold-authoring-first.excalidraw')['elements'][0]['width'],
    'height':read(EV/'final/cold-authoring-first.excalidraw')['elements'][0]['height'],
    'firstToSettled':read(EV/'final/cold-authoring-diffs.json')['firstToSettled'],
    'settledToReload':read(EV/'final/cold-authoring-diffs.json')['settledToReload']}}
save('summary.json',summary)
print(json.dumps({k:v for k,v in summary.items() if k not in ['emptyImport','nonemptyImport','normalizations','originalRecordsAfterAllOperations','viewNativeDifferences']},ensure_ascii=False,indent=2))
