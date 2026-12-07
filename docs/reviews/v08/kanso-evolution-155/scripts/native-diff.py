import json,zipfile,difflib,sys
from pathlib import Path
left,right,label=map(Path,sys.argv[1:])
out=Path('evidence/v08/kanso-evolution-155')
def diff(a,b,path='$'):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  rows=[]
  for k in dict.fromkeys([*a,*b]):
   if k not in a:rows.append({'path':path+'.'+k,'before_missing':True,'after':b[k]})
   elif k not in b:rows.append({'path':path+'.'+k,'before':a[k],'after_missing':True})
   else:rows+=diff(a[k],b[k],path+'.'+k)
  return rows
 if isinstance(a,list):
  rows=[]
  for i in range(max(len(a),len(b))):
   if i>=len(a):rows.append({'path':path+'['+str(i)+']','before_missing':True,'after':b[i]})
   elif i>=len(b):rows.append({'path':path+'['+str(i)+']','before':a[i],'after_missing':True})
   else:rows+=diff(a[i],b[i],path+'['+str(i)+']')
  return rows
 return [] if a==b else [{'path':path,'before':a,'after':b}]
with zipfile.ZipFile(left) as za,zipfile.ZipFile(right) as zb:
 a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'))
 changes=diff(a,b)
 entries=[]
 for name in dict.fromkeys([*za.namelist(),*zb.namelist()]):
  aa=za.read(name) if name in za.namelist() else None;bb=zb.read(name) if name in zb.namelist() else None
  item={'name':name,'before_bytes':len(aa) if aa is not None else None,'after_bytes':len(bb) if bb is not None else None,'direct_bytes_equal':aa==bb}
  if aa is not None and bb is not None and aa!=bb and name.endswith(('.json','.md')):
   item['full_unified_diff']=''.join(difflib.unified_diff(aa.decode().splitlines(True),bb.decode().splitlines(True),fromfile=str(left)+'/'+name,tofile=str(right)+'/'+name))
  entries.append(item)
 media=[]
 for item in a['attachments']:
  other=next((x for x in b['attachments'] if x['id']==item['id']),None)
  pa='attachments/'+item['path'];pb='attachments/'+other['path'] if other else ''
  def native_path(z,p):
   return p if p in z.namelist() else next((n for n in z.namelist() if n.endswith('/'+p.split('/')[-1])),p)
  pa=native_path(za,pa);pb=native_path(zb,pb)
  media.append({'attachment_id':item['id'],'before_entry':pa,'after_entry':pb,'before_bytes':len(za.read(pa)),'after_bytes':len(zb.read(pb)) if pb in zb.namelist() else None,'direct_bytes_equal':other is not None and za.read(pa)==zb.read(pb)})
 result={'left':str(left),'right':str(right),'left_entry_order':za.namelist(),'right_entry_order':zb.namelist(),'left_counts':{k:len(a[k]) for k in ['notes','notebooks','versions','attachments']},'right_counts':{k:len(b[k]) for k in ['notes','notebooks','versions','attachments']},'manifest_diffs':changes,'entries':entries,'media':media}
 (out/(str(label)+'-raw-diff.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 (out/(str(label)+'-left-workspace.json')).write_bytes(za.read('workspace.json'));(out/(str(label)+'-right-workspace.json')).write_bytes(zb.read('workspace.json'))
 print(json.dumps({'label':str(label),'manifest_diffs':len(changes),'paths':[x['path'] for x in changes],'entries_equal':sum(x['direct_bytes_equal'] for x in entries),'entry_count':len(entries),'media':media},ensure_ascii=False))
