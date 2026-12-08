from pathlib import Path
import json,sys,collections
sys.path.insert(0,str(Path(__file__).parent))
from native_business import atlas
from compare_native import diff
OUT=Path('/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-308')
def native(label): return next((OUT/'downloads'/label).glob('*.atlas'))
paths={
'cold':native('atlas-whole-cold-offline-native-export'),
'first-empty':native('atlas-first-empty-restore-immediate-native-export'),
'new-after-first':native('atlas-after-first-empty-restore-new-work-native-export'),
'second-empty':native('atlas-second-empty-restore-final-native-export'),
'original':Path('/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-294/inputs/atlas-fresh-submitted-next-edit.atlas')}
data={}
for label,p in paths.items():
 m,h,rs,es=atlas(p);data[label]=(m,h,rs,es)
 d=OUT/'business'/('atlas-'+label);d.mkdir(parents=True,exist_ok=True)
 (d/'header.json').write_text(json.dumps(h,ensure_ascii=False,indent=2))
 (d/'records.json').write_text(json.dumps(rs,ensure_ascii=False,indent=2))
def header_business(h):
 h=json.loads(json.dumps(h));owner=h.pop('ownerId',None)
 for group in ['planDrafts','trainingDrafts']:
  for d in h.get(group,[]):
   if isinstance(d.get('key'),str) and owner: d['key']=d['key'].replace(owner,'CURRENT_OWNER')
   if isinstance(d.get('value'),dict) and 'ownerId' in d['value']: d['value']['ownerId']='CURRENT_OWNER'
 return h
def compare(a,b):
 ma,ha,ra,ea=data[a];mb,hb,rb,eb=data[b]
 rraw=diff({x['id']:x for x in ra},{x['id']:x for x in rb})
 records=diff({x['id']:{k:v for k,v in x.items() if k!='userId'} for x in ra},{x['id']:{k:v for k,v in x.items() if k!='userId'} for x in rb})
 media=[{'id':i,'name':e['meta'].get('name'),'beforeBytes':len(e['bytes']),'afterBytes':len(eb.get(i,{}).get('bytes',b'')),'equal':i in eb and e['bytes']==eb[i]['bytes']} for i,e in ea.items() if e['meta']['type']=='media']
 return {'before':str(paths[a]),'after':str(paths[b]),'records':[len(ra),len(rb)],'recordBusinessDiff':records,'fullRawRecordDiff':rraw,'fullRawHeaderDiff':diff(ha,hb),'headerBusinessDiff':diff(header_business(ha),header_business(hb)),'planDrafts':[len(ha.get('planDrafts',[])),len(hb.get('planDrafts',[]))],'trainingDrafts':[len(ha.get('trainingDrafts',[])),len(hb.get('trainingDrafts',[]))],'media':media,'allMediaEqual':all(x['equal'] for x in media)}
report={'method':'Direct full business values including whitespace/newlines and original media bytes. Current user ownership remapping is explicitly reported in fullRawRecordDiff/fullRawHeaderDiff and normalized only at owner fields and owner component of draft key. No text trimming.','firstEmpty':compare('cold','first-empty'),'secondEmpty':compare('new-after-first','second-empty')}
base={x['id']:x for x in data['original'][2]};final={x['id']:x for x in data['second-empty'][2]}
report['originalBusinessPreserved']={'records':len(base),'missing':[i for i in base if i not in final],'diff':diff({i:{'kind':x['kind'],'data':x['data']} for i,x in base.items()},{i:{'kind':final[i]['kind'],'data':final[i]['data']} for i in base if i in final})}
report['finalCounts']=dict(collections.Counter(x['kind'] for x in data['second-empty'][2]))
downloads=[]
for label in ['travel','bench','squat']:
 receipt=json.loads((OUT/'downloads'/('atlas-cold-all-originals-'+label+'.json')).read_text())
 p=Path(receipt['completed']['filePath']);matches=[i for i,e in data['original'][3].items() if e['meta']['type']=='media' and e['bytes']==p.read_bytes()]
 downloads.append({'file':str(p),'bytes':p.stat().st_size,'matchingOriginalEntries':matches,'equal':bool(matches)})
report['actualOriginalDownloads']=downloads
(OUT/'atlas-two-empty-restores-full-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'firstEmpty':{k:report['firstEmpty'][k] for k in ['records','recordBusinessDiff','headerBusinessDiff','allMediaEqual']},'secondEmpty':{k:report['secondEmpty'][k] for k in ['records','recordBusinessDiff','headerBusinessDiff','allMediaEqual']},'originalBusinessPreserved':report['originalBusinessPreserved'],'finalCounts':report['finalCounts'],'actualOriginalDownloadsEqual':all(x['equal'] for x in downloads)},ensure_ascii=False))
