from pathlib import Path
import json,sys
from native_business import kanso,OUT
from compare_native import diff,norm,mapped,attachment_file
TABLES=['workspaces','notebooks','notes','links','aliases','versions','notionImports','attachments','htmlAssets','graphDismissals']
def identity(x):
 return str(x.get('id') or (x.get('note_id'),x.get('title'),x.get('name'))) if isinstance(x,dict) else json.dumps(x,ensure_ascii=False,sort_keys=True)
def canon(k):
 n=norm(k,mapped(k))
 for a in n.get('attachments',[]):a['path']='ATTACHMENT-FILE['+a['note_id']+'|'+a['name']+']'
 for key in ['exported_at','sourceOrigins']:n.pop(key,None)
 for key in TABLES:
  if isinstance(n.get(key),list):n[key]=sorted(n[key],key=identity)
 ds=[]
 for d in n.get('captureDrafts',[]):
  ds.append({'prefix':d.get('prefix'),'data':d.get('data'),'files':[{x:y for x,y in f.items() if x!='path'} for f in d.get('files',[])]})
 n['captureDrafts']=sorted(ds,key=lambda d:json.dumps(d['data'],ensure_ascii=False,sort_keys=True))
 return n
def pair(a,b,label):
 ak,af=kanso(a);bk,bf=kanso(b)
 folder=OUT/'business';folder.mkdir(exist_ok=True)
 for name,k in [('input',ak),('output',bk)]:(folder/(label+'-'+name+'-workspace.json')).write_text(json.dumps(k,ensure_ascii=False,indent=2))
 raw=diff(ak,bk);business=diff(canon(ak),canon(bk))
 media=[]
 for x in ak['attachments']:
  ys=[y for y in bk['attachments'] if (y['note_id'],y['name'])==(x['note_id'],x['name'])]
  xb,xp=attachment_file(x,af)
  media.append({'owner':x['note_id'],'name':x['name'],'inputBytes':len(xb),'matches':[{'id':y['id'],'bytes':len(attachment_file(y,bf)[0]),'bytesEqual':xb==attachment_file(y,bf)[0]} for y in ys]})
 drafts=[]
 for x in ak.get('captureDrafts',[]):
  ys=[y for y in bk.get('captureDrafts',[]) if y['data'].get('notebookId')==x['data'].get('notebookId')]
  drafts.append({'input':x,'matches':[{'output':y,'completeDataEqual':x['data']==y['data'],'files':[{'input':f,'output':g,'bytesEqual':af[f['path']]==bf[g['path']],'bytes':len(af[f['path']])} for f in x.get('files',[]) for g in y.get('files',[]) if f['name']==g['name']]} for y in ys]})
 result={'label':label,'input':str(a),'output':str(b),'method':'Every native workspace business field, complete strings without trimming, every original attachment and pending file compared directly as bytes. Only export timestamp/origins, portable attachment addresses, table row order, capture storage key/write timestamp/file address are excluded from business equality; all raw values and raw differences retained. No new digest or checksum.',
 'counts':{'input':{x:len(ak[x]) for x in TABLES if isinstance(ak.get(x),list)},'output':{x:len(bk[x]) for x in TABLES if isinstance(bk.get(x),list)}},'rawDifferences':raw,'businessDifferences':business,'attachments':media,'captureDrafts':drafts}
 path=OUT/(label+'.json');path.write_text(json.dumps(result,ensure_ascii=False,indent=2))
 summary={'label':label,'businessDifferences':len(business),'differencePaths':[d['path'] for d in business],'attachments':len(media),'attachmentBytesAllExact':all(any(y['bytesEqual'] for y in x['matches']) for x in media),'captureDataAllExact':all(any(y['completeDataEqual'] and all(f['bytesEqual'] for f in y['files']) for y in x['matches']) for x in drafts),'counts':result['counts'],'report':str(path)}
 (OUT/(label+'-summary.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False))
if __name__=='__main__':pair(Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3])
