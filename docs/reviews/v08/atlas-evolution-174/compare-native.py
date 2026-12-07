from pathlib import Path
import json,re
from native_compare import decode,differences,compare
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/atlas-evolution-174'
source=R/'evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas'
a=decode(source)
def row_id(r):
 v=r.get('value',{});return (v['kind'],v['id']) if 'kind' in v and 'id' in v else None
source_ids=[row_id(r) for r in a['records'] if row_id(r)]
ids=set(source_ids)
summary=[]
for name in ['before','after']:
 path=E/'native-exports'/(name+'-after-controls.atlas')
 b=decode(path)
 kept=[r for r in b['records'] if not row_id(r) or row_id(r) in ids]
 extras=[r for r in b['records'] if row_id(r) and row_id(r) not in ids]
 diff=differences(a['records'],kept)
 allowed=[d for d in diff if re.fullmatch(r'\$\[\d+\]\.value\.(userId|ownerId)',d['path'])]
 remaining=[d for d in diff if d not in allowed]
 target_ids=[row_id(r) for r in kept if row_id(r)]
 full=compare(source,path)
 (E/'raw'/(name+'-native-full-differences.json')).write_text(json.dumps(full,ensure_ascii=False,indent=2)+'\n')
 result={'source':str(source),'target':str(path),'sourceRecordCount':len(source_ids),'preservedRecordCount':len(target_ids),'targetRecordCount':len(target_ids)+len(extras),'idsAndRecordOrderEqual':source_ids==target_ids,'ownershipDifferences':allowed,'remainingValueDifferences':remaining,'explicitUiPreferenceWrites':extras,'media':full['media']}
 (E/'raw'/(name+'-native-preservation.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 passed=(source_ids==target_ids and len(source_ids)==98 and not remaining and len(extras)==3 and {r['value']['data']['key'] for r in extras}=={'display','training_logging','health_sync'} and all(r['value']['kind']=='preferences' for r in extras) and len(full['media'])==2 and all(m['bytesEqual'] and not m['metadataDifferences'] for m in full['media']))
 summary.append({'name':name,'passed':passed,'originalRecords':len(source_ids),'preservedRecords':len(target_ids),'nativeUiPreferenceRecords':len(extras),'originalSetCount':sum(r.get('value',{}).get('kind')=='sets' for r in a['records']),'ownerChanges':len(allowed),'remainingValueDifferences':remaining,'idsAndRecordOrderEqual':source_ids==target_ids,'media':[{'id':m['aId'],'bytes':m['aLength'],'bytesEqual':m['bytesEqual'],'metadataDifferences':m['metadataDifferences']} for m in full['media']]})
(E/'raw'/'native-preservation-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps([{**r,'remainingValueDifferences':len(r['remainingValueDifferences'])} for r in summary],ensure_ascii=False,indent=2))
assert all(r['passed'] for r in summary)
