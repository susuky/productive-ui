from pathlib import Path
import json,zipfile,difflib
root=Path('/home/nvidia/ping/productive-ui');ev=root/'evidence/v08/kanso-refinement-42'
a=zipfile.ZipFile(ev/'native/final-before-import.zip');b=zipfile.ZipFile(ev/'native/final-after-import.zip')
wa=json.loads(a.read('workspace.json'));wb=json.loads(b.read('workspace.json'))
(ev/'native/final-before-workspace.json').write_text(json.dumps(wa,ensure_ascii=False,indent=2))
(ev/'native/final-after-workspace.json').write_text(json.dumps(wb,ensure_ascii=False,indent=2))
records=[]
missing={'missing':True}
def cmp(x,y,path=''):
 if type(x)!=type(y):
  records.append({'path':path,'equal':False,'before':x,'after':y,'kind':'type'});return
 if isinstance(x,dict):
  for k in sorted(set(x)|set(y)):
   if k not in x or k not in y:records.append({'path':path+'/'+k,'equal':False,'before':x.get(k,missing),'after':y.get(k,missing),'kind':'missing'})
   else:cmp(x[k],y[k],path+'/'+k)
 elif isinstance(x,list):
  for i in range(max(len(x),len(y))):
   if i>=len(x) or i>=len(y):records.append({'path':path+'/'+str(i),'equal':False,'before':x[i] if i<len(x) else missing,'after':y[i] if i<len(y) else missing,'kind':'missing'})
   else:cmp(x[i],y[i],path+'/'+str(i))
  if not x and not y:records.append({'path':path,'equal':True,'before':[],'after':[],'kind':'empty-array'})
 else:records.append({'path':path,'equal':x==y,'before':x,'after':y,'kind':'value'})
cmp(wa,wb)
(ev/'native-field-comparison.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
entries=[]
def meta(z,n):
 i=z.getinfo(n);return {'filename':i.filename,'dateTime':i.date_time,'compression':i.compress_type,'uncompressedBytes':i.file_size,'compressedBytes':i.compress_size,'createSystem':i.create_system,'flagBits':i.flag_bits,'externalAttributes':i.external_attr,'extraRawHex':i.extra.hex(),'comment':i.comment.decode('utf8','replace')}
for name in sorted(set(a.namelist())|set(b.namelist())):
 exists_a=name in a.namelist();exists_b=name in b.namelist()
 entries.append({'name':name,'beforeExists':exists_a,'afterExists':exists_b,'bytesEqual':exists_a and exists_b and a.read(name)==b.read(name),'beforeMetadata':meta(a,name) if exists_a else None,'afterMetadata':meta(b,name) if exists_b else None})
result={'before':str(ev/'native/final-before-import.zip'),'after':str(ev/'native/final-after-import.zip'),'archiveBytesEqual':(ev/'native/final-before-import.zip').read_bytes()==(ev/'native/final-after-import.zip').read_bytes(),'entryOrderEqual':a.namelist()==b.namelist(),'entries':entries,'comparedFields':len(records),'equalFields':sum(r['equal'] for r in records),'fieldDifferences':[r for r in records if not r['equal']],'noteCount':len(wa['notes']),'attachmentCount':len(wa['attachments']),'versionCount':len(wa['versions']),'noteIdsEqual':[n['id'] for n in wa['notes']]==[n['id'] for n in wb['notes']],'linksEqual':wa['links']==wb['links']}
(ev/'native-comparison-summary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('NATIVE',len(entries),sum(e['bytesEqual'] for e in entries),len(records),len(result['fieldDifferences']),'NOTES',len(wa['notes']),'ATTACHMENTS',len(wa['attachments']))
print('DIFFERENCES',json.dumps(result['fieldDifferences'],ensure_ascii=False))
print('RAW DIFFERENT',[e['name'] for e in entries if not e['bytesEqual']])
canvas=next(n for n in wa['notes'] if n['id']=='17a39832-a059-4ffc-b875-30a62081bd43')
print('CANVAS CONTENT KEYS',canvas['content'].keys());print('ATTACHMENTS',json.dumps(wa['attachments'],ensure_ascii=False)[:4500])
