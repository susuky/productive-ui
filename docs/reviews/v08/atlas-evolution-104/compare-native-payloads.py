from pathlib import Path
import json,copy
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/atlas-evolution-104'
E=ROOT/'evidence/v08/atlas-evolution-104'
ns={'__name__':'native_reader'}
exec((D/'native-records.py').read_text(),ns)
read_native=ns['read_native'];differences=ns['differences']
source=json.loads((ROOT/'evidence/v08/atlas-cold-100/native-final-source-records.json').read_text())
old=[r['value'] for r in source if r['type']=='record']
expected_note=json.loads((E/'baseline-note-flow.json').read_text())['expectedNote']
sid='50f6598a-fbf0-4092-b39b-781f30a5ef58'
def leaves(v):
 if isinstance(v,dict):return sum(leaves(x) for x in v.values())
 if isinstance(v,list):return sum(leaves(x) for x in v)
 return 1
def relationships(v,path=''):
 out=[]
 if isinstance(v,dict):
  for k,x in v.items():
   p=path+'/'+k
   if k.lower().endswith('id') or k in ['order','position','sortOrder','index','date','status']:out.append({'path':p,'value':x})
   out.extend(relationships(x,p))
 elif isinstance(v,list):
  for i,x in enumerate(v):out.extend(relationships(x,path+'/'+str(i)))
 return out
all_results={}
for variant in ['baseline','candidate-final']:
 env,wrappers=read_native(E/(variant+'-final.atlas' if variant=='baseline' else variant+'.atlas'))
 (E/(variant+'-export-records.json')).write_text(json.dumps(wrappers,ensure_ascii=False,indent=2)+'\n')
 records=[r['value'] for r in wrappers if r['type']=='record'];byid={r['id']:r for r in records}
 checks=[]
 for before in old:
  after=byid.get(before['id']);expected=copy.deepcopy(before['data'])
  if before['id']==sid:expected['note']=expected_note
  item={'id':before['id'],'kind':before['kind'],'present':after is not None,'payloadLeafCount':leaves(expected),'expectedIntentionalPayloadChange':'native 27-character middle insertion in note' if before['id']==sid else None}
  if after is not None:
   item.update({'payloadExact':expected==after['data'],'payloadDifferences':differences(expected,after['data']),'identityAndStableMetadataExact':all(before[k]==after[k] for k in ['id','kind','createdAt','deletedAt']),'metadataDifferences':differences({k:v for k,v in before.items() if k!='data'},{k:v for k,v in after.items() if k!='data'}),'orderAndRelationships':relationships(before['data']),'orderAndRelationshipsExact':relationships(before['data'])==relationships(after['data'])})
  checks.append(item)
 ids=[r['id'] for r in old];relative=[r['id'] for r in records if r['id'] in ids]
 new=[r for r in records if r['id'] not in ids]
 result={'sourceRecordCount':len(old),'exportRecordCount':len(records),'uniqueIDs':len(byid)==len(records),'sourceIDsPreserved':all(r['id'] in byid for r in old),'sourceRelativeExportOrderPreserved':relative==ids,'sourceOrder':ids,'exportSourceOrder':relative,'allOriginalPayloadsExactWithIntentionalNote':all(x.get('payloadExact',False) for x in checks),'allStableMetadataExact':all(x.get('identityAndStableMetadataExact',False) for x in checks),'allSourceOrderAndRelationshipsExact':all(x.get('orderAndRelationshipsExact',False) for x in checks),'sourcePayloadLeafCount':sum(x['payloadLeafCount'] for x in checks),'checks':checks,'addedNativeRecords':new,'nativeEnvelope':{k:env.get(k) for k in ['schemaVersion','ownerId','recordCount','mode','selfContained','createdAt','snapshotRevision']},'originalSessionRecordedAt':byid[sid]['data'].get('recordedAt'),'originalSessionNoteLength':len(byid[sid]['data'].get('note',''))}
 all_results[variant]=result
(E/'native-payload-comparison.json').write_text(json.dumps(all_results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:{kk:v[kk] for kk in ['sourceRecordCount','exportRecordCount','uniqueIDs','sourceIDsPreserved','sourceRelativeExportOrderPreserved','allOriginalPayloadsExactWithIntentionalNote','allStableMetadataExact','allSourceOrderAndRelationshipsExact','sourcePayloadLeafCount','originalSessionRecordedAt','originalSessionNoteLength']} for k,v in all_results.items()},ensure_ascii=False))
