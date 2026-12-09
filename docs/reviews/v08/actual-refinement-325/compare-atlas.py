from pathlib import Path
import json,sys,collections
from native_business import atlas
def diff(a,b,path='$'):
 if type(a)!=type(b) and not (isinstance(a,(int,float)) and isinstance(b,(int,float))):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  rows=[]
  for k in sorted(a.keys()|b.keys()):
   if k not in a:rows.append({'path':path+'.'+k,'added':b[k]})
   elif k not in b:rows.append({'path':path+'.'+k,'removed':a[k]})
   else:rows+=diff(a[k],b[k],path+'.'+k)
  return rows
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in diff(x,y,path+'['+str(i)+']')]
 return [] if a==b else [{'path':path,'before':a,'after':b}]
def header_business(header):
 h=json.loads(json.dumps(header));owner=h.pop('ownerId',None)
 for group in ['planDrafts','trainingDrafts','sessionNoteDrafts']:
  for draft in h.get(group,[]):
   if owner and isinstance(draft.get('key'),str):draft['key']=draft['key'].replace(owner,'CURRENT_OWNER')
   if isinstance(draft.get('value'),dict) and 'ownerId' in draft['value']:draft['value']['ownerId']='CURRENT_OWNER'
   if isinstance(draft.get('value'),dict) and 'userId' in draft['value']:draft['value']['userId']='CURRENT_OWNER'
 return h
def business(rows):
 return {r['id']:{'kind':r['kind'],'data':r['data'],'deletedAt':r.get('deletedAt')} for r in rows}
def compare(before,after,out):
 ma,ha,ra,ea=atlas(before);mb,hb,rb,eb=atlas(after)
 media=[{'id':key,'name':item['meta'].get('name'),'beforeBytes':len(item['bytes']),'afterBytes':len(eb.get(key,{}).get('bytes',b'')),'equal':key in eb and item['bytes']==eb[key]['bytes']} for key,item in ea.items() if item['meta']['type']=='media']
 aa,bb=business(ra),business(rb)
 original={key:bb[key] for key in aa if key in bb}
 report={'before':str(before),'after':str(after),'method':'Direct complete native business values, including all whitespace/newlines, and original media bytes. Ownership namespace is normalized only in explicit owner fields and draft keys. Every raw difference is retained. No trimming or generated hashes.','records':[len(ra),len(rb)],'countsBefore':dict(collections.Counter(r['kind']for r in ra)),'countsAfter':dict(collections.Counter(r['kind']for r in rb)),'missingIds':[key for key in aa if key not in bb],'addedIds':[key for key in bb if key not in aa],'recordBusinessDiff':diff(aa,bb),'originalRecordBusinessDiff':diff(aa,original),'fullRawRecordDiff':diff({r['id']:r for r in ra},{r['id']:r for r in rb}),'headerBusinessDiff':diff(header_business(ha),header_business(hb)),'originalPlanDraftsDiff':diff(header_business(ha).get('planDrafts',[]),header_business(hb).get('planDrafts',[])),'fullRawHeaderDiff':diff(ha,hb),'planDrafts':[len(ha.get('planDrafts',[])),len(hb.get('planDrafts',[]))],'trainingDrafts':[len(ha.get('trainingDrafts',[])),len(hb.get('trainingDrafts',[]))],'sessionNoteDrafts':[len(ha.get('sessionNoteDrafts',[])),len(hb.get('sessionNoteDrafts',[]))],'media':media,'allOriginalMediaEqual':all(x['equal']for x in media)}
 out=Path(out);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
 decoded=out.parent/'business'/out.stem;decoded.mkdir(parents=True,exist_ok=True)
 for label,h,rs in [('before',ha,ra),('after',hb,rb)]:
  (decoded/(label+'-header.json')).write_text(json.dumps(h,ensure_ascii=False,indent=2));(decoded/(label+'-records.json')).write_text(json.dumps(rs,ensure_ascii=False,indent=2))
 print(json.dumps({k:report[k]for k in ['records','missingIds','addedIds','recordBusinessDiff','headerBusinessDiff','originalPlanDraftsDiff','allOriginalMediaEqual']},ensure_ascii=False))
 return report
if __name__=='__main__':compare(sys.argv[1],sys.argv[2],sys.argv[3])
