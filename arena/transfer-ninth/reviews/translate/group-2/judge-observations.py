import json,glob
from pathlib import Path
def load(p):return json.loads(Path(p).read_text())
for p in sorted(glob.glob('core/Z*/*/record.json')):
 j=load(p)
 print(p,len(j))
 for k,v in j.items():
  d=v.get("data")
  if d:
   if k=='T12': print(k,d["entry"],d["processing"],d["total"],d["saved"])
   for x,y in d.items():
    if isinstance(y,dict) and y.get("diff"): print(k,x,y['diff'][:2])
    if (x=='temporary' and y) or (x!='temporary' and y==False and type(y)==bool):print(k,x,y)
   if k=='T01' and d['actual']!='館員的備註':print(k,d['actual'])
   if k=='T02' and (len(d['five'])!=5 or d['target']!='嗨，{guest}！'):print(k,d['five'],d['target'])
   if k=='T05' and d['actual']!='冬港明信片':print(k,d['actual'])
   if k=='T11' and d['target']!='Bienvenue, {guest} !':print(k,d['target'])
  if v.get("error"): print(k,v["error"][:220])

