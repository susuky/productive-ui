import json,struct,sys,collections,os
from pathlib import Path
EV=Path(os.environ.get('REVIEW_EVIDENCE_DIR',Path(__file__).resolve().parents[1]/'evidence'))
def unpack(file,outname):
 b=Path(file).read_bytes();o=len(b'TRAINING-ATLAS-BACKUP\n');n=struct.unpack_from('<I',b,o)[0];m=json.loads(b[o+4:o+4+n]);o+=4+n;chunks={}
 while o<len(b):
  token=b[o:o+32].hex();n=struct.unpack_from('<I',b,o+32)[0];o+=36;chunks[token]=b[o:o+n];o+=n
 out=EV/'decoded'/outname;out.mkdir(parents=True,exist_ok=True);rows=[];media={}
 for e in m['entries']:
  data=b''.join(chunks[c['sha256']] for c in e['chunks'])
  if e['type']=='records':
   rows=[json.loads(x) for x in data.decode().splitlines() if x.strip()]
   (out/'records.jsonl').write_bytes(data);(out/'records.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
  else:
   media[e['id']]={'name':e['name'],'bytes':data}
   (out/e['name']).write_bytes(data)
 (out/'inventory.json').write_text(json.dumps({'file':str(file),'fileBytes':len(b),'recordCount':m['recordCount'],'ownerId':m['ownerId'],'media':[{'id':k,'name':v['name'],'bytes':len(v['bytes'])} for k,v in media.items()]},indent=2))
 return m,rows,media
def changes(a,b,p='$'):
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':p+'.'+k,'added':b[k]})
   elif k not in b:out.append({'path':p+'.'+k,'removed':a[k]})
   else:out.extend(changes(a[k],b[k],p+'.'+k))
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':p,'before':a,'after':b}]
  return [v for i,(x,y) in enumerate(zip(a,b)) for v in changes(x,y,p+'['+str(i)+']')]
 return [] if a==b else [{'path':p,'before':a,'after':b}]
def compare(left,right,name):
 lm,lr,lf=unpack(left,name+'-left');rm,rr,rf=unpack(right,name+'-right')
 l={r['value']['id']:r['value'] for r in lr if r['type']=='record'};r={x['value']['id']:x['value'] for x in rr if x['type']=='record'}
 header=changes(lr[0],rr[0]);diff={i:changes(l[i],r[i]) for i in l.keys()&r.keys() if l[i]!=r[i]}
 media=[{'id':i,'name':v['name'],'leftBytes':len(v['bytes']),'rightBytes':len(rf[i]['bytes']) if i in rf else None,'exactBytesEqual':i in rf and v['bytes']==rf[i]['bytes'],'nameEqual':i in rf and v['name']==rf[i]['name']} for i,v in lf.items()]
 result={'left':str(left),'right':str(right),'leftCount':len(l),'rightCount':len(r),'leftKinds':dict(collections.Counter(x['kind'] for x in l.values())),'rightKinds':dict(collections.Counter(x['kind'] for x in r.values())),'removedIds':sorted(l.keys()-r.keys()),'addedRecords':[r[i] for i in sorted(r.keys()-l.keys())],'headerDifferences':header,'recordDifferences':diff,'media':media}
 (EV/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print(json.dumps({'comparison':name,'leftCount':len(l),'rightCount':len(r),'kinds':result['rightKinds'],'removedIds':result['removedIds'],'addedRecords':len(result['addedRecords']),'headerDifferences':header,'differencePathCounts':dict(collections.Counter(d['path'] for ds in diff.values() for d in ds)),'media':media},ensure_ascii=False,indent=2))
 return result
if __name__=='__main__':compare(Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3])
