from pathlib import Path
from copy import deepcopy
import json, zipfile

import argparse
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[5]);p.add_argument('--out',type=Path);args=p.parse_args()
root=args.root.resolve()
evidence=root/'evidence/v08/kanso-evolution-105'
paths={
 'original':root/'evidence/v08/kanso-cold-99/workspace-before.zip',
 'before':evidence/'before-workspace.zip',
 'after':evidence/'after-workspace.zip',
}
def diff(a,b,path='$'):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for key in dict.fromkeys([*a,*b]):
   if key not in a or key not in b:out.append({'path':path+'.'+key,'before':a.get(key),'after':b.get(key)})
   else:out.extend(diff(a[key],b[key],path+'.'+key))
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path+'.length','before':len(a),'after':len(b)}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in diff(x,y,path+f'[{i}]')]
 return [] if a==b else [{'path':path,'before':a,'after':b}]

def array_order(a,b,path='$'):
 out=[]
 if isinstance(a,dict) and isinstance(b,dict):
  for key in a:
   if key in b:out.extend(array_order(a[key],b[key],path+'.'+key))
 elif isinstance(a,list) and isinstance(b,list):
  out.append({'path':path,'length':len(a),'same_length':len(a)==len(b),'ordered_equal':a==b})
  for i,(x,y) in enumerate(zip(a,b)):out.extend(array_order(x,y,path+f'[{i}]'))
 return out

archives={name:zipfile.ZipFile(path) for name,path in paths.items()}
data={name:json.loads(z.read('workspace.json')) for name,z in archives.items()}
results=[]
for source,target in [('original','before'),('original','after'),('before','after')]:
 a,b=data[source],data[target]
 za,zb=archives[source],archives[target]
 raw=diff(a,b)
 aa,bb=deepcopy(a),deepcopy(b)
 aa.pop('exported_at');bb.pop('exported_at')
 amap={item['id']:item for item in aa['attachments']}
 bmap={item['id']:item for item in bb['attachments']}
 mapping=[]
 for ident,attachment in amap.items():
  if ident in bmap:
   mapping.append({'attachment_id':ident,'source_storage_path':attachment['path'],'target_storage_path':bmap[ident]['path']})
   bmap[ident]['path']=attachment['path']
 normalized=diff(aa,bb)
 target_to_source={row['target_storage_path']:row['source_storage_path'] for row in mapping}
 def target_name(name):
  for old,new in target_to_source.items():
   if name=='attachments/'+old:return 'attachments/'+new
  return name
 source_names=za.namelist()
 target_names=[target_name(name) for name in zb.namelist()]
 files=[]
 for name in source_names:
  if name=='workspace.json':continue
  actual_target=next((n for n in zb.namelist() if target_name(n)==name),None)
  x=za.read(name)
  y=zb.read(actual_target) if actual_target else b''
  raw_equal=x==y
  if name.startswith('notes/') and name.endswith('.md'):
   y_normalized=y
   for old,new in target_to_source.items():
    y_normalized=y_normalized.replace(old.encode(),new.encode())
  else:y_normalized=y
  files.append({'source_member':name,'target_member':actual_target,'source_bytes':len(x),'target_bytes':len(y),'bytes_equal':raw_equal,'equal_after_attachment_storage_path_remap':x==y_normalized})
 report={
  'comparison':source+' -> '+target,
  'raw_workspace_differences':raw,
  'normalizations':{'exported_at':'export operation timestamp omitted','attachment_storage_path_remap':mapping},
  'workspace_equal_after_listed_normalizations':not normalized,
  'remaining_workspace_differences':normalized,
  'top_level_keys_and_order_equal':list(a)==list(b),
  'all_arrays_and_nested_arrays':array_order(aa,bb),
  'zip_member_names_and_order_equal_after_storage_path_remap':source_names==target_names,
  'file_comparisons':files,
  'pass':not normalized and source_names==target_names and all(x['equal_after_attachment_storage_path_remap'] for x in files)
 }
 results.append(report)
for z in archives.values():z.close()
report={
 'method':'Direct recursive value/ordered-array comparison and direct native byte equality; only listed export timestamp and attachment storage path remaps normalized.',
 'inputs':{k:str(v.relative_to(root)) for k,v in paths.items()},
 'workspace_top_level_fields':list(data['original']),
 'counts':{k:len(v) for k,v in data['original'].items() if isinstance(v,(dict,list))},
 'comparisons':results,
 'all_pass':all(x['pass'] for x in results)
}
if args.out:args.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'all_pass':report['all_pass'],'comparisons':[{'pair':x['comparison'],'raw_difference_paths':[d['path'] for d in x['raw_workspace_differences']],'native_members':len(x['file_comparisons']),'array_paths':len(x['all_arrays_and_nested_arrays']),'pass':x['pass']} for x in results]},ensure_ascii=False))
if not report['all_pass']:raise SystemExit(1)
