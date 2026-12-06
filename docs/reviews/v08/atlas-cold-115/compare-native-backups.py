from pathlib import Path
import json,struct,collections
BASE=Path('/home/nvidia/ping/productive-ui')
E=BASE/'evidence/v08/atlas-cold-115'
def decode(path):
 raw=path.read_bytes();prefix=b'TRAINING-ATLAS-BACKUP\n';off=len(prefix);length=struct.unpack('<I',raw[off:off+4])[0]
 envelope=json.loads(raw[off+4:off+4+length]);off+=4+length
 chunks=[]
 while off<len(raw):
  # Skip the native bundle's existing 32-byte chunk key; no digest is computed or checked.
  size=struct.unpack('<I',raw[off+32:off+36])[0]
  chunks.append(raw[off+36:off+36+size]);off+=36+size
 stream=b''.join(chunks).decode('utf-8')
 rows=[json.loads(line) for line in stream.splitlines()]
 return envelope,rows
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
a,ar=decode(E/'native-original.atlas');b,br=decode(E/'native-reexport.atlas')
(E/'native-reexport-envelope.json').write_text(json.dumps(b,ensure_ascii=False,indent=2))
(E/'native-reexport-record-stream.json').write_text(json.dumps(br,ensure_ascii=False,indent=2))
ra=[x['value'] for x in ar if x['type']=='record'];rb=[x['value'] for x in br if x['type']=='record']
recorddiff=differences(ra,rb,'records')
datanorm=lambda r:[{k:v for k,v in x.items() if k!='userId'} for x in r]
timekeys={'createdAt','updatedAt','deletedAt','startedAt','endedAt','completedAt'}
def timestamps(obj,path='$'):
 out={}
 if isinstance(obj,dict):
  for k,v in obj.items():
   p=path+'.'+k
   if k in timekeys or k.endswith('Timestamp'):out[p]=v
   if isinstance(v,(dict,list)):out.update(timestamps(v,p))
 elif isinstance(obj,list):
  for i,v in enumerate(obj):out.update(timestamps(v,f'{path}[{i}]'))
 return out
ta=timestamps(ra,'records');tb=timestamps(rb,'records')
report={'source':'Both bundles downloaded through native UI; second from fresh owned empty runtime/profile after native restore completed.',
'original_record_count':len(ra),'reexport_record_count':len(rb),
'kind_counts':dict(collections.Counter(x['kind'] for x in ra)),
'IDs_in_stream_order_equal':[x['id'] for x in ra]==[x['id'] for x in rb],
'full_records_equal_without_normalization':ra==rb,
'all_records_except_owner_userId_equal':datanorm(ra)==datanorm(rb),
'record_differences':recorddiff,'stream_header_differences':differences([x for x in ar if x['type']!='record'],[x for x in br if x['type']!='record'],'stream_metadata'),
'envelope_differences':differences(a,b,'envelope'),
'timestamp_field_count':len(ta),'timestamp_differences':differences(ta,tb,'timestamps'),
'original_records':ra,'reexport_records':rb,
'no_new_hash_or_checksum_computation':True}
(E/'native-full-record-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k not in ['original_records','reexport_records']},ensure_ascii=False,indent=2))
