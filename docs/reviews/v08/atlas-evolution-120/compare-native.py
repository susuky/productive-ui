from pathlib import Path
import json,struct,collections
P=Path('/home/nvidia/ping/productive-ui');E=P/'evidence/v08/atlas-evolution-120'
def decode(path):
 raw=path.read_bytes();off=len(b'TRAINING-ATLAS-BACKUP\n');length=struct.unpack('<I',raw[off:off+4])[0];envelope=json.loads(raw[off+4:off+4+length]);off+=4+length;chunks=[]
 while off<len(raw):
  size=struct.unpack('<I',raw[off+32:off+36])[0];chunks.append(raw[off+36:off+36+size]);off+=36+size
 return envelope,[json.loads(line) for line in b''.join(chunks).decode().splitlines()]
def differences(a,b,path='$'):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':path+'.'+k,'before':'<absent>','after':b[k]})
   elif k not in b:out.append({'path':path+'.'+k,'before':a[k],'after':'<absent>'})
   else:out+=differences(a[k],b[k],path+'.'+k)
  return out
 if isinstance(a,list):
  out=[]
  if len(a)!=len(b):out.append({'path':path+'.length','before':len(a),'after':len(b)})
  for i,(x,y) in enumerate(zip(a,b)):out+=differences(x,y,f'{path}[{i}]')
  return out
 return [] if a==b else [{'path':path,'before':a,'after':b}]
def compare(aPath,bPath,label):
 a,ar=decode(aPath);b,br=decode(bPath);ra=[x['value'] for x in ar if x['type']=='record'];rb=[x['value'] for x in br if x['type']=='record']
 norm=lambda r:[{k:v for k,v in x.items() if k!='userId'} for x in r]
 timekeys={'createdAt','updatedAt','deletedAt','startedAt','endedAt','completedAt'}
 def times(obj,path='records'):
  out={}
  if isinstance(obj,dict):
   for k,v in obj.items():
    p=path+'.'+k
    if k in timekeys or k.endswith('Timestamp'):out[p]=v
    if isinstance(v,(dict,list)):out.update(times(v,p))
  elif isinstance(obj,list):
   for i,v in enumerate(obj):out.update(times(v,f'{path}[{i}]'))
  return out
 ta,tb=times(ra),times(rb)
 report={'source':str(aPath),'destination':str(bPath),'original_record_count':len(ra),'reexport_record_count':len(rb),'kind_counts':dict(collections.Counter(x['kind'] for x in ra)),'IDs_in_stream_order_equal':[x['id'] for x in ra]==[x['id'] for x in rb],'full_records_equal_without_normalization':ra==rb,'all_records_except_owner_userId_equal':norm(ra)==norm(rb),'record_differences':differences(ra,rb,'records'),'stream_header_differences':differences([x for x in ar if x['type']!='record'],[x for x in br if x['type']!='record'],'stream_metadata'),'envelope_differences':differences(a,b,'envelope'),'timestamp_field_count':len(ta),'timestamp_differences':differences(ta,tb,'timestamps'),'original_records':ra,'reexport_records':rb,'method':'Full recursive value comparison of every native exported record and envelope field. Native existing digest fields are copied as exported metadata; no new digest is computed.'}
 (E/(label+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps({k:v for k,v in report.items() if k not in ['original_records','reexport_records','envelope_differences','record_differences']}|{'non_owner_record_differences':[d for d in report['record_differences'] if not d['path'].endswith('.userId')]},ensure_ascii=False))
 return report
