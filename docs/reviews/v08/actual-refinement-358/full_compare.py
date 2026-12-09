import json,collections
from pathlib import Path
from native_compare import unpack,changes
def owner_map(value,old,new):
 if isinstance(value,str):return value.replace(old,new)
 if isinstance(value,list):return [owner_map(x,old,new) for x in value]
 if isinstance(value,dict):return {owner_map(k,old,new):owner_map(v,old,new) for k,v in value.items()}
 return value
def full_compare(left,right,name,ev,allow_new=False):
 lm,lr,lf=unpack(left,name+'-left');rm,rr,rf=unpack(right,name+'-right')
 old,new=lm['ownerId'],rm['ownerId']
 expected=owner_map(lr,old,new)
 left_records={r['value']['id']:r for r in expected if r['type']=='record'}
 right_records={r['value']['id']:r for r in rr if r['type']=='record'}
 diffs={i:changes(r,right_records.get(i)) for i,r in left_records.items() if r!=right_records.get(i)}
 lh=expected[0];rh=rr[0]
 if allow_new:
  header_diffs=[]
  for k,v in lh['value'].items():
   if k.endswith('Drafts') and isinstance(v,list):
    actual={x['key']:x for x in rh['value'][k]}
    for item in v:
     header_diffs+=changes(item,actual.get(item['key']),'$.value.'+k+'.'+item['key'])
   else:header_diffs+=changes(v,rh['value'].get(k),'$.value.'+k)
 else:header_diffs=changes(lh,rh)
 media=[{'id':i,'name':m['name'],'bytes':len(m['bytes']),'equal':i in rf and rf[i]['name']==m['name'] and rf[i]['bytes']==m['bytes']} for i,m in lf.items()]
 added=sorted(right_records.keys()-left_records.keys())
 result={'left':str(left),'right':str(right),'ownerMapping':{old:new},'originalCount':len(left_records),'resultCount':len(right_records),'originalValuesCompared':len(left_records),'recordDifferences':diffs,'draftHeaderDifferences':header_diffs,'media':media,'addedRecordIds':added,'addedMediaIds':sorted(rf.keys()-lf.keys()),'allowNewRecords':allow_new}
 result['pass']=not diffs and not header_diffs and all(x['equal'] for x in media) and (allow_new or not added and len(lf)==len(rf))
 Path(ev,name+'.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 return result
