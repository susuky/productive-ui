from pathlib import Path
import json,copy,re
p=Path(__file__).parent
pairs=[('before-move','moved'),('before-move','move-undone'),('moved','move-redone'),('move-redone','rotation-undone'),('rotated','rotation-redone'),('text-edited','text-redone'),('settled-before','settled-moved'),('settled-before','settled-undone'),('settled-moved','settled-redone'),('settled-rotation-before','settled-rotation-undone'),('settled-rotated','settled-rotation-redone'),('keyboard-before','keyboard-undone')]
history={'version','versionNonce','updated'}
def delta(a,b,path=''):
 if type(a)!=type(b) and not (isinstance(a,(int,float)) and isinstance(b,(int,float))): return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(a.keys()|b.keys()):
   if k not in a or k not in b:out.append({'path':path+'/'+k,'before':a.get(k),'after':b.get(k)})
   else:out+=delta(a[k],b[k],path+'/'+k)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  return [x for i,(aa,bb) in enumerate(zip(a,b)) for x in delta(aa,bb,path+'/'+str(i))]
 return [] if a==b else [{'path':path,'before':a,'after':b}]
def canonical(d):
 d=copy.deepcopy(d)
 for e in d.get('elements',[]):
  for k in history:e.pop(k,None)
  if e.get('boundElements'):e['boundElements']=sorted(e['boundElements'],key=lambda x:(x.get('type',''),x.get('id','')))
 return d
out={}
for a,b in pairs:
 fa=[f for f in p.glob('*.excalidraw') if re.fullmatch(r'kanso-download-\d{3}-'+re.escape(a)+r'\.excalidraw',f.name)];fb=[f for f in p.glob('*.excalidraw') if re.fullmatch(r'kanso-download-\d{3}-'+re.escape(b)+r'\.excalidraw',f.name)]
 if not fa or not fb:continue
 da=json.loads(fa[0].read_text());db=json.loads(fb[0].read_text())
 raw=delta(da,db);sem=delta(canonical(da),canonical(db))
 material=[x for x in sem if not (isinstance(x.get('before'),(int,float)) and isinstance(x.get('after'),(int,float)) and abs(x['before']-x['after'])<.01)]
 key=a+'__'+b;out[key]={'beforeFile':fa[0].name,'afterFile':fb[0].name,'allDifferences':raw,'differencesAfterRemovingHistoryMetadataAndOrderingBindingSets':sem,'differencesOverPoint01OrNonNumeric':material,'elementIdsBefore':[e['id'] for e in da['elements']],'elementIdsAfter':[e['id'] for e in db['elements']]}
 print(key,'raw',len(raw),'semantic',len(sem),'material',len(material),json.dumps(material[:8],ensure_ascii=False))
(p/'kanso-native-history-full-differences-v2.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
