import importlib.util,json,collections,sys
from pathlib import Path
docs=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('fullvalues',docs/'full-values-compare.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
root=docs.parents[3];ev=root/'evidence/v08/actual-refinement-384'
left=Path(sys.argv[1]) if len(sys.argv)>1 else root/'.artifacts/actual-refinement-384/after/inputs/complete-input-381.atlas'
prefix=sys.argv[2] if len(sys.argv)>2 else 'original381'
right=ev/'downloads/07-recipient2-restored-full.atlas'
full=mod.compare(left,right,prefix+'-to-final-all-fields',ev)
lm,lr,lf=mod.unpack(left,ev/('decoded/'+prefix+'-retention-left'))
rm,rr,rf=mod.unpack(right,ev/('decoded/'+prefix+'-retention-right'))
expected=mod.mapped(lr[0]['value'],lm['ownerId'],rm['ownerId']);actual=rr[0]['value']
headers={};drafts=[]
for k in sorted(set(expected)|set(actual)):
 a=expected.get(k);b=actual.get(k)
 if isinstance(a,list) and isinstance(b,list) and all(isinstance(x,dict) and 'key' in x for x in a+b):
  am={x['key']:x for x in a};bm={x['key']:x for x in b}
  old=[{'key':key,'equal':v==bm.get(key),'differences':mod.changes(v,bm.get(key))} for key,v in am.items()]
  added=[bm[key] for key in sorted(bm.keys()-am.keys())]
  headers[k]={'originalCount':len(a),'finalCount':len(b),'everyOriginalValue':old,'addedCompleteValues':added,'allOriginalValuesEqual':all(x['equal'] for x in old)}
  if 'draft' in k.lower():drafts.append({'key':k,'original':len(a),'final':len(b),'originalValuesEqual':all(x['equal'] for x in old)})
 else:headers[k]={'differences':mod.changes(a,b),'equal':a==b}
newkind=collections.Counter(x['value']['kind'] for x in full['addedRecords'])
result={'originalRecordCount':full['leftCount'],'finalRecordCount':full['rightCount'],'allOriginalRecordFieldDifferencesAfterOwnerMapping':full['allRecordDifferencesAfterExplicitOwnerMapping'],'removedOriginalRecordIds':full['removedIds'],'addedRecordKinds':dict(newkind),'completeHeaderRetention':headers,'draftCounts':drafts,'originalMediaAllBytesEqual':full['allMediaBytesEqual'],'allFinalMedia':[{'id':i,'name':v['entry']['name'],'bytes':len(v['bytes'])} for i,v in rf.items()]}
(ev/(prefix+'-and-new-full-retention.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'summary':{'originalRecordCount':result['originalRecordCount'],'finalRecordCount':result['finalRecordCount'],'removedOriginalRecordIds':result['removedOriginalRecordIds'],'addedRecordKinds':result['addedRecordKinds'],'draftCounts':drafts,'originalMediaAllBytesEqual':result['originalMediaAllBytesEqual'],'allFinalMedia':result['allFinalMedia']}}))
