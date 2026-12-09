import json,zipfile
from pathlib import Path
EVI=Path('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361')
def map_native_members(before,after,name):
 with zipfile.ZipFile(before)as a,zipfile.ZipFile(after)as b:
  av=json.loads(a.read('workspace.json'));bv=json.loads(b.read('workspace.json'))
  battach={x['id']:x for x in bv['attachments']}
  transport={x['path']:battach[x['id']]['path']for x in av['attachments']}
  rows=[]
  for member in a.namelist():
   if member=='workspace.json':continue
   mapped=member
   if member.startswith('attachments/'):mapped='attachments/'+transport[member.split('/',1)[1]]
   x=a.read(member);y=b.read(mapped)
   normalized=x
   if member.startswith('notes/') and member.endswith('.md'):
    for old,new in transport.items():normalized=normalized.replace(old.encode(),new.encode())
   rows.append({'before_member':member,'after_member':mapped,'raw_equal':x==y,'transport_mapped_equal':normalized==y,'before_bytes':len(x),'after_bytes':len(y)})
  detail={'sourceOrigins':{'before':av['sourceOrigins'],'after':bv['sourceOrigins']},'attachment_paths':transport,'members':rows,'all_transport_mapped_bytes_equal':all(r['transport_mapped_equal']for r in rows),'original_aliases_preserved':all(v in bv['aliases']for v in av['aliases'])}
  (EVI/(name+'.json')).write_text(json.dumps(detail,ensure_ascii=False,indent=2))
  return detail
